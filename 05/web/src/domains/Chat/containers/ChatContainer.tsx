"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useChat } from "../hooks/useChat";
import { ChatComposer } from "../components/ChatComposer";
import { ChatHeader } from "../components/ChatHeader";
import { ChatMessages } from "../components/ChatMessages";

export function ChatContainer() {
  const { messages, sendMessage, isPending, error } = useChat();
  const [draftPrompt, setDraftPrompt] = useState("");

  return (
    <div className="bg-background text-foreground flex h-dvh flex-col overflow-hidden">
      <ChatHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden px-4 sm:px-6">
        <div className="flex-1 overflow-y-auto py-5 sm:py-7">
          <ChatMessages
            messages={messages}
            isPending={isPending}
            onSelectExample={setDraftPrompt}
          />
        </div>
        <div className="flex flex-col gap-2 border-t border-primary/15 py-4">
          {error && (
            <p
              className="text-destructive flex items-center gap-2 text-sm"
              role="alert"
            >
              <TriangleAlert className="size-4 shrink-0" />
              {error}
            </p>
          )}
          <ChatComposer
            value={draftPrompt}
            onValueChange={setDraftPrompt}
            onSend={sendMessage}
            disabled={isPending}
          />
        </div>
      </main>
    </div>
  );
}
