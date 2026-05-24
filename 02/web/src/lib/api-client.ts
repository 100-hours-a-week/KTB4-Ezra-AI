import { clearAccessToken, readAccessToken } from "@/lib/access-token";

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
};

export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;

  constructor(status: number, detail: unknown, message?: string) {
    super(message ?? `API request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function resolveBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL!;
}

export async function apiStreamRequest(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ReadableStreamDefaultReader<Uint8Array>> {
  const { method = "GET", body, auth = false, signal } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const stored = readAccessToken();
    if (stored) {
      headers["Authorization"] = `Bearer ${stored.token}`;
    }
  }

  const response = await fetch(`${resolveBaseUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (auth && response.status === 401) {
    clearAccessToken();
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(response.status, payload);
  }

  if (!response.body) {
    throw new Error("Response body is not readable");
  }

  return response.body.getReader();
}

export async function apiRequest<TResponse>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  const { method = "GET", body, auth = false, signal } = options;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const stored = readAccessToken();
    if (stored) {
      headers["Authorization"] = `Bearer ${stored.token}`;
    }
  }

  const response = await fetch(`${resolveBaseUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (auth && response.status === 401) {
    clearAccessToken();
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  const contentType = response.headers.get("Content-Type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    throw new ApiError(response.status, payload);
  }

  return payload as TResponse;
}
