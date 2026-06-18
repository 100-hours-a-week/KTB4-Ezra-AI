"use client";

import {
  createContext,
  useCallback,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import useSWR from "swr";
import {
  ApiError,
  clearStoredToken,
  getTokenServerSnapshot,
  getTokenSnapshot,
  setStoredToken,
  subscribeToToken,
} from "@/utils/api";
import {
  fetchMe,
  login as loginRequest,
  logout as logoutRequest,
  signup as signupRequest,
} from "../api";
import type { AuthUser, SigninDto, SignupDto } from "../types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  login: (dto: SigninDto) => Promise<void>;
  signup: (dto: SignupDto) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // The token lives in localStorage; `useSyncExternalStore` reads it (null on
  // the server) and re-renders on login/logout so SWR re-keys accordingly.
  const token = useSyncExternalStore(
    subscribeToToken,
    getTokenSnapshot,
    getTokenServerSnapshot,
  );

  const {
    data: user,
    isLoading,
    mutate,
  } = useSWR<AuthUser>(token ? ["auth/me", token] : null, fetchMe, {
    shouldRetryOnError: false,
    onError: (error) => {
      // A rejected token is no longer useful — drop it and fall back to guest.
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        clearStoredToken();
      }
    },
  });

  const login = useCallback(
    async (dto: SigninDto) => {
      const { access_token } = await loginRequest(dto);
      setStoredToken(access_token);
      await mutate();
    },
    [mutate],
  );

  const signup = useCallback(
    async (dto: SignupDto) => {
      // Signup returns the user but no token, so log in right after.
      await signupRequest(dto);
      await login({ email: dto.email, password: dto.password });
    },
    [login],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Best effort: even if the server call fails, clear the local session.
    }
    clearStoredToken();
    await mutate(undefined, { revalidate: false });
  }, [mutate]);

  const status: AuthStatus = useMemo(() => {
    if (!token) return "unauthenticated";
    if (user) return "authenticated";
    if (isLoading) return "loading";
    return "unauthenticated";
  }, [token, user, isLoading]);

  const value = useMemo<AuthContextValue>(
    () => ({ user: user ?? null, status, login, signup, logout }),
    [user, status, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
