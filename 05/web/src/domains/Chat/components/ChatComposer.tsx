"use client";

import { type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { PROMPT_MAX_LENGTH } from "../types";

type ChatComposerProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSend: (prompt: string) => void;
  disabled: boolean;
};

export function ChatComposer({
  value,
  onValueChange,
  onSend,
  disabled,
}: ChatComposerProps) {
  const canSend = value.trim().length > 0 && !disabled;

  function submit() {
    if (!canSend) return;
    onSend(value);
    onValueChange("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <InputGroup className="border-primary/25 bg-card shadow-sm">
        <InputGroupTextarea
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={PROMPT_MAX_LENGTH}
          rows={1}
          aria-label="억울함 입력"
          className="max-h-40 min-h-16 rounded-md"
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            className="ml-auto rounded-full"
            disabled={!canSend}
            aria-label="억울함 제출"
          >
            <ArrowUp className="size-4" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
