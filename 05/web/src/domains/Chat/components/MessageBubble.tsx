import { cn } from "@/utils/cn";
import type { ChatMessage } from "../types";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const roleLabel = isUser ? "원고 진술" : "놀부 판례";

  return (
    <div
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[86%] rounded-md border px-4 py-3 text-sm leading-6 whitespace-pre-wrap wrap-break-word shadow-sm sm:max-w-[78%]",
          isUser
            ? "rounded-br-sm border-primary/20 bg-primary text-primary-foreground"
            : "rounded-bl-sm border-primary/15 bg-card text-card-foreground",
        )}
      >
        <span
          className={cn(
            "mb-1.5 block text-[11px] font-semibold tracking-[0.08em]",
            isUser ? "text-primary-foreground/70" : "text-muted-foreground",
          )}
        >
          {roleLabel}
        </span>
        <p>{message.content}</p>
        {message.model && (
          <span className="text-muted-foreground mt-2 block border-t border-primary/10 pt-2 text-xs">
            참고 서기관: {message.model}
          </span>
        )}
      </div>
    </div>
  );
}
