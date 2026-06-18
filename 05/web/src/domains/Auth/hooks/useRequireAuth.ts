"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./useAuth";
import type { AuthStatus } from "../containers/AuthProvider";

/** Redirects to /login once we know the visitor is not authenticated. */
export function useRequireAuth(): AuthStatus {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  return status;
}
