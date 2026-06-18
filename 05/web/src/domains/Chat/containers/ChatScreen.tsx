"use client";

import { Loader2 } from "lucide-react";
import { useRequireAuth } from "@/domains/Auth/hooks/useRequireAuth";
import { ChatContainer } from "./ChatContainer";

export function ChatScreen() {
  const status = useRequireAuth();

  if (status !== "authenticated") {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      </div>
    );
  }

  return <ChatContainer />;
}
