"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { createCommentRequest } from "@/domains/Post/api";
import type { CommentFormValues } from "@/domains/Post/types";
import { ApiError } from "@/lib/api-client";
import { Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

type CommentFormProps = {
  postId: number;
  onCreated: () => void;
};

function resolveErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return "Log in to leave a comment.";
  }
  return "Could not post the comment. Please try again.";
}

export function CommentForm({ postId, onCreated }: CommentFormProps) {
  const currentUser = useCurrentUser();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<CommentFormValues>({
    defaultValues: { content: "" },
  });

  const isAuthenticated = currentUser.status === "authenticated";

  const submitComment = async (values: CommentFormValues) => {
    setSubmitError(null);
    try {
      await createCommentRequest(postId, { content: values.content });
      reset();
      onCreated();
    } catch (error) {
      setSubmitError(resolveErrorMessage(error));
    }
  };

  return (
    <form className="rounded-xl" onSubmit={handleSubmit(submitComment)}>
      <Textarea
        aria-describedby={errors.content ? "comment-content-error" : undefined}
        aria-invalid={Boolean(errors.content)}
        disabled={!isAuthenticated}
        id="comment-content"
        placeholder={
          isAuthenticated ? "Write a comment" : "Log in to write a comment"
        }
        {...register("content", {
          required: "Enter a comment.",
          minLength: {
            value: 3,
            message: "Use at least 3 characters.",
          },
        })}
      />

      {errors.content ? (
        <p className="text-sm text-stone-600" id="comment-content-error">
          {errors.content.message}
        </p>
      ) : null}

      {submitError ? (
        <p
          className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {submitError}
        </p>
      ) : null}

      <div className="mt-4 flex justify-end">
        <Button disabled={isSubmitting || !isAuthenticated} type="submit">
          <Send aria-hidden="true" size={16} />
          Comment
        </Button>
      </div>
    </form>
  );
}
