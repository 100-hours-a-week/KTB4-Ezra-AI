"use client";

import { useState } from "react";
import { Loader2, LogOut, Scale, Stamp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/domains/Auth/hooks/useAuth";

export function ChatHeader() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="border-b border-primary/15 bg-card/95 px-4 py-3 shadow-sm">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 sm:px-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-md shadow-sm">
            <Scale className="size-5" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-base font-semibold">놀부법전</span>
            <span className="text-muted-foreground truncate text-xs">
              사소한 억울함도 엄숙하게 접수합니다
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-md border border-primary/20 bg-accent/50 px-2.5 py-1 text-xs font-medium text-accent-foreground sm:flex">
            <Stamp className="size-3.5" />
            사건 접수중
          </div>
          {user && (
            <span className="text-muted-foreground hidden max-w-24 truncate text-xs md:block">
              {user.nickname}
            </span>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-label="로그아웃"
          >
            {isLoggingOut ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
