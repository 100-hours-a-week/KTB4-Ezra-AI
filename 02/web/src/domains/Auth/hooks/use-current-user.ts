"use client";

import { getMeRequest, type UserResponse } from "@/domains/Auth/api";
import { readAccessToken, subscribeToAuthChange } from "@/lib/access-token";
import { useSyncExternalStore } from "react";
import useSWR from "swr";

export type CurrentUserState =
  | { status: "anonymous" }
  | { status: "loading" }
  | { status: "authenticated"; user: UserResponse };

function getTokenSnapshot(): string | null {
  return readAccessToken()?.token ?? null;
}

function getServerTokenSnapshot(): string | null {
  return null;
}

export function useCurrentUser(): CurrentUserState {
  const token = useSyncExternalStore(
    subscribeToAuthChange,
    getTokenSnapshot,
    getServerTokenSnapshot,
  );

  const { data, isLoading } = useSWR(
    token ? ["/users/me", token] : null,
    () => getMeRequest(),
  );

  if (!token) return { status: "anonymous" };
  if (isLoading) return { status: "loading" };
  if (data) return { status: "authenticated", user: data };
  return { status: "anonymous" };
}
