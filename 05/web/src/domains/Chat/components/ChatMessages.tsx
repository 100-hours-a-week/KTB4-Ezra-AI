"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

import type { ChatMessage } from "../types";

import { Logo } from "@/resources";
import { MessageBubble } from "./MessageBubble";

type ChatMessagesProps = {
  messages: ChatMessage[];
  isPending: boolean;
};

export function ChatMessages({ messages, isPending }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const isEmpty = messages.length === 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isPending]);

  if (isEmpty && !isPending) {
    return (
      <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-3 text-center">
        <Image src={Logo} alt="Logo" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {isPending && (
        <div className="flex justify-start">
          <div className="bg-muted text-muted-foreground flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm">
            <Loader2 className="size-4 animate-spin" />
            고민중...
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
