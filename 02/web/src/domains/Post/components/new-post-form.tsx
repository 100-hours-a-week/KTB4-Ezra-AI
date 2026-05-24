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
import { createPostRequest } from "@/domains/Post/api";
import type { NewPostFormValues } from "@/domains/Post/types";
import { ApiError } from "@/lib/api-client";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<NewPostFormValues>({
    defaultValues: {
      title: "",
      summary: "",
      content: "",
    },
  });

  const isAuthenticated = currentUser.status === "authenticated";

  const submitNewPost = async (values: NewPostFormValues) => {
    setSubmitError(null);
    try {
      const created = await createPostRequest({
        title: values.title,
        summary: values.summary || null,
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

        <Field data-invalid={Boolean(errors.summary)}>
          <FieldLabel htmlFor="post-summary">요약</FieldLabel>
          <Textarea
            aria-describedby={errors.summary ? "post-summary-error" : undefined}
            aria-invalid={Boolean(errors.summary)}
            className="min-h-24"
            id="post-summary"
            placeholder="간단한 요약"
            {...register("summary", {
              minLength: {
                value: 12,
                message: "12자 이상 입력하세요.",
              },
            })}
          />
          <FieldError errors={[errors.summary]} id="post-summary-error" />
        </Field>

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

      <Button disabled={isSubmitting || !isAuthenticated} type="submit">
        <Send aria-hidden="true" size={16} />
        게시하기
      </Button>
    </form>
  );
}
