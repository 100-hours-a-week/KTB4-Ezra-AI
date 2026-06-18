"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./useAuth";
import type { AuthStatus } from "../containers/AuthProvider";

/** Sends already-authenticated visitors away from auth pages to the chat. */
export function useRedirectIfAuthenticated(): AuthStatus {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
    }
  }, [status, router]);

  return status;
}
