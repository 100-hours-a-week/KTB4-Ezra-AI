"use client";

import { Button } from "@/components/ui/button";
import { logoutRequest } from "@/domains/Auth/api";
import { AuthControls } from "@/domains/Auth/components/auth-controls";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { PencilLine } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const authRoutes = new Set(["/login", "/signup"]);

export function TopNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (authRoutes.has(pathname)) {
    return null;
  }

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    try {
      await logoutRequest();
      router.push("/");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-5 sm:px-8">
        <Link className="text-base font-semibold text-stone-950" href="/">
          Edu Community
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-2">
          <Button asChild>
            <Link href="/posts/new">
              <PencilLine aria-hidden="true" size={16} />
              New post
            </Link>
          </Button>
          <AuthControls
            currentUser={currentUser}
            isLoggingOut={isLoggingOut}
            onLogout={handleLogout}
          />
        </nav>
      </div>
    </header>
  );
}
