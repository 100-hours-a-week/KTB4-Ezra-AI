const ACCESS_TOKEN_KEY = "access_token";
const ACCESS_TOKEN_EXPIRES_AT_KEY = "access_token_expires_at";
const AUTH_CHANGED_EVENT = "auth-changed";

export type StoredAccessToken = {
  token: string;
  expiresAt: Date;
};

export function readAccessToken(): StoredAccessToken | null {
  if (typeof window === "undefined") {
    return null;
  }

  const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  const expiresAtRaw = window.localStorage.getItem(ACCESS_TOKEN_EXPIRES_AT_KEY);
  if (!token || !expiresAtRaw) {
    return null;
  }

  const expiresAt = new Date(expiresAtRaw);
  if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
    clearAccessToken();
    return null;
  }

  return { token, expiresAt };
}

export function writeAccessToken({ token, expiresAt }: StoredAccessToken): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  window.localStorage.setItem(
    ACCESS_TOKEN_EXPIRES_AT_KEY,
    expiresAt.toISOString(),
  );
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearAccessToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(ACCESS_TOKEN_EXPIRES_AT_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function subscribeToAuthChange(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const storageListener = (event: StorageEvent) => {
    if (event.key === ACCESS_TOKEN_KEY || event.key === null) {
      listener();
    }
  };
  window.addEventListener(AUTH_CHANGED_EVENT, listener);
  window.addEventListener("storage", storageListener);
  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, listener);
    window.removeEventListener("storage", storageListener);
  };
}
