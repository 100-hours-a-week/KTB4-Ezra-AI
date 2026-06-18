"use client";

import { TriangleAlert } from "lucide-react";
import { useChat } from "../hooks/useChat";
import { ChatComposer } from "../components/ChatComposer";
import { ChatHeader } from "../components/ChatHeader";
import { ChatMessages } from "../components/ChatMessages";

export function ChatContainer() {
  const { messages, sendMessage, isPending, error } = useChat();

  return (
    <div className="bg-background flex h-dvh flex-col">
      <ChatHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col overflow-hidden px-4">
        <div className="flex-1 overflow-y-auto py-6">
          <ChatMessages messages={messages} isPending={isPending} />
        </div>
        <div className="flex flex-col gap-2 py-4">
          {error && (
            <p
              className="text-destructive flex items-center gap-2 text-sm"
              role="alert"
            >
              <TriangleAlert className="size-4 shrink-0" />
              {error}
            </p>
          )}
          <ChatComposer onSend={sendMessage} disabled={isPending} />
        </div>
      </main>
    </div>
  );
}
