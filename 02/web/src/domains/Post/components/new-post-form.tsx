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
import type { NewPostFormValues } from "@/domains/Post/types";
import { Send } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

function parseTags(tags: string) {
  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function NewPostForm() {
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<NewPostFormValues>({
    defaultValues: {
      title: "",
      summary: "",
      tags: "",
      content: "",
    },
  });

  const submitNewPost = (values: NewPostFormValues) => {
    setSubmittedTitle(values.title);
    reset();
  };

  const watchedTags = useWatch({ control, name: "tags" });
  const tagBadges = useMemo(() => parseTags(watchedTags), [watchedTags]);

  return (
    <form className="space-y-5" onSubmit={handleSubmit(submitNewPost)}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.title)}>
          <FieldLabel htmlFor="post-title">Title</FieldLabel>
          <Input
            aria-describedby={errors.title ? "post-title-error" : undefined}
            aria-invalid={Boolean(errors.title)}
            id="post-title"
            placeholder="Post title"
            {...register("title", {
              required: "Enter a title.",
              minLength: {
                value: 3,
                message: "Use at least 3 characters.",
              },
            })}
          />
          <FieldError errors={[errors.title]} id="post-title-error" />
        </Field>

        <Field data-invalid={Boolean(errors.summary)}>
          <FieldLabel htmlFor="post-summary">Summary</FieldLabel>
          <Textarea
            aria-describedby={errors.summary ? "post-summary-error" : undefined}
            aria-invalid={Boolean(errors.summary)}
            className="min-h-24"
            id="post-summary"
            placeholder="Short post summary"
            {...register("summary", {
              required: "Enter a summary.",
              minLength: {
                value: 12,
                message: "Use at least 12 characters.",
              },
            })}
          />
          <FieldError errors={[errors.summary]} id="post-summary-error" />
        </Field>

        <Field data-invalid={Boolean(errors.tags)}>
          <FieldLabel htmlFor="post-tags">Tags</FieldLabel>
          <Input
            aria-describedby={errors.tags ? "post-tags-error" : undefined}
            aria-invalid={Boolean(errors.tags)}
            id="post-tags"
            placeholder="Product, Frontend, Planning"
            {...register("tags", {
              required: "Enter at least one tag.",
            })}
          />
          {tagBadges.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tagBadges.map((tag, index) => (
                <span
                  className="rounded-full border border-stone-300 bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600"
                  key={`${tag}-${index}`}
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          <FieldError errors={[errors.tags]} id="post-tags-error" />
        </Field>

        <Field data-invalid={Boolean(errors.content)}>
          <FieldLabel htmlFor="post-content">Content</FieldLabel>
          <Textarea
            aria-describedby={errors.content ? "post-content-error" : undefined}
            aria-invalid={Boolean(errors.content)}
            className="min-h-56"
            id="post-content"
            placeholder="Write the post"
            {...register("content", {
              required: "Enter post content.",
              minLength: {
                value: 24,
                message: "Use at least 24 characters.",
              },
            })}
          />
          <FieldError errors={[errors.content]} id="post-content-error" />
        </Field>
      </FieldGroup>

      {submittedTitle ? (
        <p className="rounded-xl border border-stone-200 bg-stone-100 px-3 py-2 text-sm text-stone-600">
          Draft ready for {submittedTitle}.
        </p>
      ) : null}

      <Button disabled={isSubmitting} type="submit">
        <Send aria-hidden="true" size={16} />
        Publish post
      </Button>
    </form>
  );
}
