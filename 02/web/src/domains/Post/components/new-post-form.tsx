"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { createPostRequest, summarizePostRequest } from "@/domains/Post/api";
import type { NewPostFormValues } from "@/domains/Post/types";
import { ApiError } from "@/lib/api-client";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

function resolveErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return "글을 작성하려면 로그인하세요.";
  }
  return "글을 게시할 수 없습니다. 다시 시도해 주세요.";
}

export function NewPostForm() {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summarizeAbort, setSummarizeAbort] = useState<AbortController | null>(
    null,
  );
  const bufferRef = useRef("");
  const displayedRef = useRef("");

  const {
    formState: { errors, isSubmitting },
    getValues,
    handleSubmit,
    register,
    setValue,
    watch,
  } = useForm<NewPostFormValues>({
    mode: "onTouched",
    defaultValues: {
      title: "",
      summary: "",
      content: "",
    },
  });

  const isAuthenticated = currentUser.status === "authenticated";
  const summaryValue = watch("summary");

  const summarize = async (): Promise<string | null> => {
    const [title, content] = getValues(["title", "content"]);
    if (!content) return null;

    summarizeAbort?.abort();
    const abort = new AbortController();
    setSummarizeAbort(abort);
    setIsSummarizing(true);
    setSubmitError(null);

    bufferRef.current = "";
    displayedRef.current = "";
    setValue("summary", "");

    const reader = await summarizePostRequest(title, content, abort.signal);
    const decoder = new TextDecoder("utf-8");

    const typingInterval = setInterval(() => {
      if (bufferRef.current.length === 0) return;
      const char = bufferRef.current[0];
      bufferRef.current = bufferRef.current.slice(1);
      displayedRef.current += char;
      setValue("summary", displayedRef.current);
    }, 20);

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        bufferRef.current += decoder.decode(value, { stream: true });
      }

      const rest = decoder.decode();
      if (rest) bufferRef.current += rest;

      await new Promise<void>((resolve) => {
        const drain = setInterval(() => {
          if (bufferRef.current.length === 0) {
            clearInterval(drain);
            resolve();
          }
        }, 50);
      });

      return displayedRef.current;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setSubmitError("요약을 생성할 수 없습니다. 다시 시도해 주세요.");
      }
      return null;
    } finally {
      clearInterval(typingInterval);
      if (bufferRef.current.length > 0) {
        displayedRef.current += bufferRef.current;
        bufferRef.current = "";
        setValue("summary", displayedRef.current);
      }
      reader.releaseLock();
      setIsSummarizing(false);
      setSummarizeAbort(null);
    }
  };

  const submitNewPost = async (values: NewPostFormValues) => {
    setSubmitError(null);

    let summary = values.summary;
    if (!summary) {
      summary = (await summarize()) ?? "";
    }

    try {
      const created = await createPostRequest({
        title: values.title,
        summary: summary || null,
        content: values.content,
      });
      router.push(`/posts/${created.id}`);
    } catch (error) {
      setSubmitError(resolveErrorMessage(error));
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(submitNewPost)}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.title)}>
          <FieldLabel htmlFor="post-title">제목</FieldLabel>
          <Input
            aria-describedby={errors.title ? "post-title-error" : undefined}
            aria-invalid={Boolean(errors.title)}
            id="post-title"
            placeholder="글 제목"
            {...register("title", {
              required: "제목을 입력하세요.",
              minLength: {
                value: 3,
                message: "3자 이상 입력하세요.",
              },
            })}
          />
          <FieldError errors={[errors.title]} id="post-title-error" />
        </Field>

        <div className="flex items-end gap-2">
          <Field className="flex-1" data-invalid={Boolean(errors.summary)}>
            <FieldLabel htmlFor="post-summary">요약</FieldLabel>
            <Textarea
              aria-describedby={
                errors.summary ? "post-summary-error" : undefined
              }
              aria-invalid={Boolean(errors.summary)}
              className="min-h-24"
              disabled={isSummarizing}
              id="post-summary"
              placeholder="간단한 요약"
              value={summaryValue}
              {...register("summary", {
                minLength: {
                  value: 12,
                  message: "12자 이상 입력하세요.",
                },
              })}
            />
            <FieldError errors={[errors.summary]} id="post-summary-error" />
          </Field>
          <Button
            disabled={isSummarizing || !isAuthenticated}
            onClick={summarize}
            type="button"
            variant="outline"
          >
            {isSummarizing ? (
              <Loader2 aria-hidden="true" className="animate-spin" size={16} />
            ) : (
              <Sparkles aria-hidden="true" size={16} />
            )}
            {isSummarizing ? "요약 중…" : "요약"}
          </Button>
        </div>

        <Field data-invalid={Boolean(errors.content)}>
          <FieldLabel htmlFor="post-content">내용</FieldLabel>
          <Textarea
            aria-describedby={errors.content ? "post-content-error" : undefined}
            aria-invalid={Boolean(errors.content)}
            className="min-h-56"
            id="post-content"
            placeholder="내용을 작성하세요"
            {...register("content", {
              required: "내용을 입력하세요.",
              minLength: {
                value: 24,
                message: "24자 이상 입력하세요.",
              },
            })}
          />
          <FieldError errors={[errors.content]} id="post-content-error" />
        </Field>
      </FieldGroup>

      {submitError ? (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {submitError}
        </p>
      ) : null}

      {!isAuthenticated ? (
        <p className="rounded-xl border border-stone-200 bg-stone-100 px-3 py-2 text-sm text-stone-600">
          글을 작성하려면 로그인하세요.
        </p>
      ) : null}

      <Button
        disabled={isSubmitting || isSummarizing || !isAuthenticated}
        type="submit"
      >
        <Send aria-hidden="true" size={16} />
        게시하기
      </Button>
    </form>
  );
}
