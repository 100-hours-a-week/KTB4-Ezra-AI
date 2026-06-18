"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  Drumstick,
  Loader2,
  MessageCircleQuestion,
  Package,
  Scale,
  ScrollText,
} from "lucide-react";

import type { ChatMessage } from "../types";

import { Button } from "@/components/ui/button";
import { Logo } from "@/resources";
import { MessageBubble } from "./MessageBubble";

const pettyCaseExamples = [
  {
    label: "마지막 치킨 행방",
    prompt: "동생이 마지막 치킨을 먹고 증거를 인멸했습니다.",
    Icon: Drumstick,
  },
  {
    label: "택배 상자 개봉권",
    prompt: "제 이름으로 온 택배를 가족이 먼저 열어봤습니다.",
    Icon: Package,
  },
  {
    label: "단톡방 읽씹 사건",
    prompt: "친구가 단톡방에서 제 질문만 읽씹하고 있습니다.",
    Icon: MessageCircleQuestion,
  },
];

type ChatMessagesProps = {
  messages: ChatMessage[];
  isPending: boolean;
  onSelectExample: (prompt: string) => void;
};

export function ChatMessages({
  messages,
  isPending,
  onSelectExample,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const isEmpty = messages.length === 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isPending]);

  if (isEmpty && !isPending) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
        <Image
          src={Logo}
          alt="놀부법전 판관"
          className="h-auto w-44 sm:w-132"
          priority
        />
        <div className="flex max-w-xl flex-col items-center gap-2">
          <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-card px-3 py-1 text-xs font-semibold text-primary shadow-sm">
            <Scale className="size-3.5" />
            생활분쟁 특별재판부
          </div>
          <h1 className="text-2xl font-semibold tracking-normal text-foreground sm:text-3xl">
            작은 억울함도 크게 다룹니다
          </h1>
          <p className="text-muted-foreground max-w-md text-sm leading-6">
            억울한 일이 있으면 털어놓으세요. 놀부 법전의 유사한 판례를
            찾아드립니다.
          </p>
        </div>
        <div className="grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-3">
          {pettyCaseExamples.map(({ label, prompt, Icon }) => (
            <Button
              key={label}
              type="button"
              variant="outline"
              onClick={() => onSelectExample(prompt)}
              className="h-auto w-full justify-center gap-2 overflow-hidden rounded-md border-primary/15 bg-card/80 px-3 py-2 text-sm text-card-foreground shadow-sm hover:bg-accent/70"
            >
              <Icon className="size-4 text-primary" />
              <span className="min-w-0 truncate">{label}</span>
            </Button>
          ))}
        </div>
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
          <div className="border-primary/15 bg-card text-muted-foreground flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm shadow-sm">
            <ScrollText className="size-4 text-primary" />
            <Loader2 className="size-4 animate-spin" />
            판결문 초안 작성 중...
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
