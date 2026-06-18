"use client";

import { Loader2 } from "lucide-react";
import { SignupForm } from "@/domains/Auth/components/SignupForm";
import { useRedirectIfAuthenticated } from "@/domains/Auth/hooks/useRedirectIfAuthenticated";

export default function SignupPage() {
  const status = useRedirectIfAuthenticated();

  return (
    <main className="bg-background flex min-h-dvh items-center justify-center p-4">
      {status === "unauthenticated" ? (
        <SignupForm />
      ) : (
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      )}
    </main>
  );
}
