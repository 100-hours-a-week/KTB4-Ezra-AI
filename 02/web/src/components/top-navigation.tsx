"use client";

import { Button } from "@/components/ui/button";
import { logoutRequest } from "@/domains/Auth/api";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { LogOut, PencilLine } from "lucide-react";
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
    <header className="border-b border-stone-200 bg-stone-100">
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

function AuthControls({
  currentUser,
  isLoggingOut,
  onLogout,
}: {
  currentUser: ReturnType<typeof useCurrentUser>;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  if (currentUser.status === "loading") {
    return <div aria-hidden="true" className="h-9 w-20" />;
  }

  if (currentUser.status === "authenticated") {
    return (
      <>
        <span className="px-2 text-sm text-stone-700">
          {currentUser.user.nickname}
        </span>
        <Button
          aria-label="Log out"
          disabled={isLoggingOut}
          onClick={onLogout}
          variant="outline"
        >
          <LogOut aria-hidden="true" size={16} />
          Log out
        </Button>
      </>
    );
  }

  return (
    <Button asChild variant="outline">
      <Link href="/login">Log in</Link>
    </Button>
  );
}
