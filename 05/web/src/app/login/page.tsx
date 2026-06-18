"use client";

import { Loader2 } from "lucide-react";
import { LoginForm } from "@/domains/Auth/components/LoginForm";
import { useRedirectIfAuthenticated } from "@/domains/Auth/hooks/useRedirectIfAuthenticated";

export default function LoginPage() {
  const status = useRedirectIfAuthenticated();

  return (
    <main className="bg-background flex min-h-dvh items-center justify-center p-4">
      {status === "unauthenticated" ? (
        <LoginForm />
      ) : (
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      )}
    </main>
  );
}
