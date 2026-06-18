"use client";

import { useState } from "react";
import useSWRMutation from "swr/mutation";
import { ApiError } from "@/utils/api";
import { generate } from "../api";
import type { ChatMessage } from "../types";

function createMessageId(): string {
  return crypto.randomUUID();
}

export type UseChatResult = {
  messages: ChatMessage[];
  sendMessage: (prompt: string) => Promise<void>;
  isPending: boolean;
  error: string | null;
};

export function useChat(): UseChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { trigger, isMutating } = useSWRMutation(
    "/generate",
    (_key: string, { arg }: { arg: string }) => generate(arg),
  );

  async function sendMessage(rawPrompt: string) {
    const prompt = rawPrompt.trim();
    if (!prompt || isMutating) return;

    setError(null);
    setMessages((prev) => [
      ...prev,
      { id: createMessageId(), role: "user", content: prompt },
    ]);

    try {
      const { answer, model } = await trigger(prompt);
      setMessages((prev) => [
        ...prev,
        { id: createMessageId(), role: "assistant", content: answer, model },
      ]);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  return { messages, sendMessage, isPending: isMutating, error };
}
