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
import {
  type Comment,
  type Post,
  deletePostRequest,
  getPostRequest,
  listCommentsRequest,
  updatePostRequest,
} from "@/domains/Post/api";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { CommentCard } from "@/domains/Post/components/comment-card";
import { CommentForm } from "@/domains/Post/components/comment-form";
import { LikeButton } from "@/domains/Post/components/like-button";
import type { NewPostFormValues } from "@/domains/Post/types";
import { formatArticleDate } from "@/domains/Post/utils/format-article-date";
import { ApiError } from "@/lib/api-client";
import { ArrowLeft, CalendarDays, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import useSWR from "swr";

export function PostPage({ postId }: { postId: number }) {
  const {
    data: post,
    error: postError,
    isLoading: postLoading,
    mutate: mutatePost,
  } = useSWR(`/posts/${postId}`, () => getPostRequest(postId));
  const { data: comments, mutate: mutateComments } = useSWR(
    `/posts/${postId}/comments`,
    () => listCommentsRequest(postId),
  );
  const currentUser = useCurrentUser();

  const isMissing = postError instanceof ApiError && postError.status === 404;

  const isAuthor =
    currentUser.status === "authenticated" &&
    post != null &&
    currentUser.user.id === post.author_id;

  return (
    <main className="min-h-screen px-5 py-8 text-stone-950 sm:px-8">
      <article className="mx-auto w-full max-w-2xl">
        <Button asChild className="mb-8" variant="outline">
          <Link href="/">
            <ArrowLeft aria-hidden="true" size={16} />
            뒤로
          </Link>
        </Button>

        {postLoading ? (
          <p className="py-8 text-center text-sm text-stone-500">
            게시글을 불러오는 중.
          </p>
        ) : null}

        {isMissing ? (
          <p className="py-8 text-center text-sm text-stone-500">
            게시글을 찾을 수 없습니다.
          </p>
        ) : null}

        {postError && !isMissing && !post ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            게시글을 불러올 수 없습니다. 다시 시도해 주세요.
          </p>
        ) : null}

        {post ? (
          <PostContent
            post={post}
            comments={comments ?? []}
            isAuthor={isAuthor}
            onCommentCreated={() => mutateComments()}
            onPostUpdated={(updated) =>
              mutatePost(updated, { revalidate: false })
            }
          />
        ) : null}
      </article>
    </main>
  );
}

function PostContent({
  post,
  comments,
  isAuthor,
  onCommentCreated,
  onPostUpdated,
}: {
  post: Post;
  comments: Comment[];
  isAuthor: boolean;
  onCommentCreated: () => void;
  onPostUpdated: (post: Post) => void;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <EditPostForm
        post={post}
        onCancel={() => setEditing(false)}
        onSaved={(updated) => {
          onPostUpdated(updated);
          setEditing(false);
        }}
      />
    );
  }

  return (
    <>
      <h1 className="text-4xl font-semibold leading-tight">{post.title}</h1>
      {post.summary ? (
        <p className="mt-4 break-words text-lg leading-8 text-stone-600">
          {post.summary}
        </p>
      ) : null}

      <footer className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-stone-200 py-4 text-sm text-stone-500">
        <time
          className="inline-flex items-center gap-1.5"
          dateTime={post.created_at}
        >
          <CalendarDays aria-hidden="true" size={16} />
          {formatArticleDate(post.created_at)}
        </time>
        <LikeButton
          className="-ml-2"
          target={{ kind: "post", postId: post.id }}
          targetLabel={post.title}
        />
        {isAuthor ? (
          <div className="ml-auto flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditing(true)}
            >
              <Pencil aria-hidden="true" size={14} />
              수정
            </Button>
            <DeletePostButton postId={post.id} />
          </div>
        ) : null}
      </footer>

      <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-stone-700">
        {post.content}
      </div>

      <section className="mt-10 border-t border-stone-200 pt-8">
        <h2 className="text-2xl font-semibold">댓글</h2>
        <div className="mt-5">
          <CommentForm postId={post.id} onCreated={onCommentCreated} />
        </div>
        {comments.length === 0 ? (
          <p className="mt-6 py-4 text-sm text-stone-500">아직 댓글이 없습니다.</p>
        ) : (
          <div className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
            {comments.map((comment) => (
              <CommentCard comment={comment} key={comment.id} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function EditPostForm({
  post,
  onCancel,
  onSaved,
}: {
  post: Post;
  onCancel: () => void;
  onSaved: (post: Post) => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<NewPostFormValues>({
    defaultValues: {
      title: post.title,
      summary: post.summary ?? "",
      content: post.content,
    },
  });

  const submitUpdate = async (values: NewPostFormValues) => {
    setSubmitError(null);
    try {
      const updated = await updatePostRequest(post.id, {
        title: values.title,
        summary: values.summary || null,
        content: values.content,
      });
      onSaved(updated);
    } catch {
      setSubmitError("게시글을 수정할 수 없습니다. 다시 시도해 주세요.");
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(submitUpdate)}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.title)}>
          <FieldLabel htmlFor="edit-title">제목</FieldLabel>
          <Input
            aria-describedby={errors.title ? "edit-title-error" : undefined}
            aria-invalid={Boolean(errors.title)}
            id="edit-title"
            placeholder="글 제목"
            {...register("title", {
              required: "제목을 입력하세요.",
              minLength: { value: 3, message: "3자 이상 입력하세요." },
            })}
          />
          <FieldError errors={[errors.title]} id="edit-title-error" />
        </Field>

        <Field data-invalid={Boolean(errors.summary)}>
          <FieldLabel htmlFor="edit-summary">요약</FieldLabel>
          <Textarea
            aria-describedby={
              errors.summary ? "edit-summary-error" : undefined
            }
            aria-invalid={Boolean(errors.summary)}
            className="min-h-24"
            id="edit-summary"
            placeholder="간단한 요약"
            {...register("summary", {
              minLength: { value: 12, message: "12자 이상 입력하세요." },
            })}
          />
          <FieldError errors={[errors.summary]} id="edit-summary-error" />
        </Field>

        <Field data-invalid={Boolean(errors.content)}>
          <FieldLabel htmlFor="edit-content">내용</FieldLabel>
          <Textarea
            aria-describedby={
              errors.content ? "edit-content-error" : undefined
            }
            aria-invalid={Boolean(errors.content)}
            className="min-h-56"
            id="edit-content"
            placeholder="내용을 작성하세요"
            {...register("content", {
              required: "내용을 입력하세요.",
              minLength: { value: 24, message: "24자 이상 입력하세요." },
            })}
          />
          <FieldError errors={[errors.content]} id="edit-content-error" />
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

      <div className="flex gap-3">
        <Button disabled={isSubmitting} type="submit">
          변경사항 저장
        </Button>
        <Button
          disabled={isSubmitting}
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          취소
        </Button>
      </div>
    </form>
  );
}

function DeletePostButton({ postId }: { postId: number }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deletePostRequest(postId);
      router.push("/");
    } catch {
      setError("게시글을 삭제할 수 없습니다.");
      setDeleting(false);
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        {error ? (
          <span className="text-sm text-red-600">{error}</span>
        ) : null}
        <Button
          disabled={deleting}
          size="sm"
          variant="outline"
          onClick={() => setConfirming(false)}
        >
          취소
        </Button>
        <Button
          className="bg-red-600 text-white hover:bg-red-700"
          disabled={deleting}
          size="sm"
          onClick={handleDelete}
        >
          {deleting ? "삭제 중..." : "삭제 확인"}
        </Button>
      </div>
    );
  }

  return (
    <Button
      size="sm"
      variant="outline"
      className="text-red-600 hover:text-red-700"
      onClick={() => setConfirming(true)}
    >
      <Trash2 aria-hidden="true" size={14} />
      삭제
    </Button>
  );
}
