"use client";

import { getMeRequest, type UserResponse } from "@/domains/Auth/api";
import { readAccessToken, subscribeToAuthChange } from "@/lib/access-token";
import { useEffect, useState, useSyncExternalStore } from "react";

export type CurrentUserState =
  | { status: "anonymous" }
  | { status: "loading" }
  | { status: "authenticated"; user: UserResponse };

type FetchedUser = {
  token: string;
  user: UserResponse | null;
};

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
  const [fetchedUser, setFetchedUser] = useState<FetchedUser | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }
    let cancelled = false;
    getMeRequest()
      .then((user) => {
        if (!cancelled) {
          setFetchedUser({ token, user });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchedUser({ token, user: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!token) {
    return { status: "anonymous" };
  }
  if (fetchedUser?.token === token) {
    return fetchedUser.user
      ? { status: "authenticated", user: fetchedUser.user }
      : { status: "anonymous" };
  }
  return { status: "loading" };
}
