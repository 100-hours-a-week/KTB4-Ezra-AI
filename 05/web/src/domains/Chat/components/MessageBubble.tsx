import { cn } from "@/utils/cn";
import type { ChatMessage } from "../types";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[80%] rounded-lg px-4 py-2.5 text-sm whitespace-pre-wrap wrap-break-word border",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground",
        )}
      >
        {message.content}
        {message.model && (
          <span className="text-muted-foreground mt-1.5 block text-xs">
            {message.model}
          </span>
        )}
      </div>
    </div>
  );
}
