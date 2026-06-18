"use client";

import { Loader2 } from "lucide-react";
import { useRequireAuth } from "@/domains/Auth/hooks/useRequireAuth";
import { ChatContainer } from "./ChatContainer";

export function ChatScreen() {
  const status = useRequireAuth();

  if (status !== "authenticated") {
    return (
      <div className="bg-background flex h-dvh items-center justify-center">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Loader2 className="size-5 animate-spin" />
          법정 문을 여는 중...
        </div>
      </div>
    );
  }

  return <ChatContainer />;
}
