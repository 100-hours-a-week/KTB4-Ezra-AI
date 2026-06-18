/**
 * Shared HTTP transport for the FastAPI backend (../api).
 *
 * Owns the base URL, bearer-token storage, and a single `apiFetch` helper that
 * normalizes JSON parsing and error shapes. Domain-specific calls build on top
 * of this in each domain's `api.ts`.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

const TOKEN_STORAGE_KEY = "ai-chat.access_token";

const tokenListeners = new Set<() => void>();

function notifyTokenListeners(): void {
  for (const listener of tokenListeners) listener();
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  notifyTokenListeners();
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  notifyTokenListeners();
}

/**
 * `useSyncExternalStore` bindings so React reads the bearer token without an
 * effect — avoids the SSR/CSR hydration mismatch and the `set-state-in-effect`
 * pattern, while still reacting to login/logout (and other tabs).
 */
export function subscribeToToken(listener: () => void): () => void {
  tokenListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === TOKEN_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    tokenListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getTokenSnapshot(): string | null {
  return getStoredToken();
}

export function getTokenServerSnapshot(): string | null {
  return null;
}

/** Error thrown for any non-2xx response (or a failed network request). */
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Pulls a human-readable message out of a FastAPI error body. */
function extractErrorMessage(status: number, body: unknown): string {
  if (isRecord(body)) {
    const { detail } = body;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      const firstWithMessage = detail.find(
        (item): item is { msg: string } =>
          isRecord(item) && typeof item.msg === "string",
      );
      if (firstWithMessage) return firstWithMessage.msg;
    }
  }
  if (status === 401) return "Invalid email or password.";
  if (status >= 500) return "The server ran into a problem. Please try again.";
  return `Request failed (${status}).`;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

type ApiFetchOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Attach the stored bearer token, if present. */
  auth?: boolean;
  signal?: AbortSignal;
};

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { method = "GET", body, auth = false, signal } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getStoredToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (cause) {
    throw new ApiError(
      0,
      `Cannot reach the API at ${API_BASE_URL}. Is the server running?`,
      cause,
    );
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  const data = text ? safeJsonParse(text) : null;

  if (!response.ok) {
    if (response.status === 429) {
      const retryAfter = response.headers.get("retry-after");
      const suffix = retryAfter ? ` Try again in ${retryAfter}s.` : "";
      throw new ApiError(429, `Too many requests.${suffix}`, data);
    }
    throw new ApiError(
      response.status,
      extractErrorMessage(response.status, data),
      data,
    );
  }

  return data as T;
}
