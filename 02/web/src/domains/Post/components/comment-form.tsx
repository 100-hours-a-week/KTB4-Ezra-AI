"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CommentFormValues } from "@/domains/Post/types";
import { Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

export function CommentForm() {
  const [submittedComment, setSubmittedComment] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<CommentFormValues>({
    defaultValues: {
      content: "",
    },
  });

  const submitComment = (values: CommentFormValues) => {
    setSubmittedComment(values.content);
    reset();
  };

  return (
    <form className="rounded-xl" onSubmit={handleSubmit(submitComment)}>
      <Textarea
        aria-describedby={errors.content ? "comment-content-error" : undefined}
        aria-invalid={Boolean(errors.content)}
        id="comment-content"
        placeholder="Write a comment"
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

      {submittedComment ? (
        <p className="mt-3 rounded-xl border border-stone-200 bg-stone-100 px-3 py-2 text-sm text-stone-600">
          Comment ready to submit.
        </p>
      ) : null}

      <div className="mt-4 flex justify-end">
        <Button disabled={isSubmitting} type="submit">
          <Send aria-hidden="true" size={16} />
          Comment
        </Button>
      </div>
    </form>
  );
}
