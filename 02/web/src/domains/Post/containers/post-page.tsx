"use client";

import { Button } from "@/components/ui/button";
import {
  type Comment,
  type Post,
  getPostRequest,
  listCommentsRequest,
} from "@/domains/Post/api";
import { CommentCard } from "@/domains/Post/components/comment-card";
import { CommentForm } from "@/domains/Post/components/comment-form";
import { LikeButton } from "@/domains/Post/components/like-button";
import { formatArticleDate } from "@/domains/Post/utils/format-article-date";
import { ApiError } from "@/lib/api-client";
import { ArrowLeft, CalendarDays } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type PostPageState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ready"; post: Post; comments: Comment[] };

export function PostPage({ postId }: { postId: number }) {
  const [state, setState] = useState<PostPageState>({ status: "loading" });

  const loadComments = useCallback(async () => {
    const comments = await listCommentsRequest(postId);
    setState((current) =>
      current.status === "ready" ? { ...current, comments } : current,
    );
  }, [postId]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getPostRequest(postId), listCommentsRequest(postId)])
      .then(([post, comments]) => {
        if (cancelled) return;
        setState({ status: "ready", post, comments });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 404) {
          setState({ status: "missing" });
          return;
        }
        setState({
          status: "error",
          message: "Could not load the post. Please try again.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [postId]);

  return (
    <main className="min-h-screen px-5 py-8 text-stone-950 sm:px-8">
      <article className="mx-auto w-full max-w-2xl">
        <Button asChild className="mb-8" variant="outline">
          <Link href="/">
            <ArrowLeft aria-hidden="true" size={16} />
            Back
          </Link>
        </Button>

        {state.status === "loading" ? (
          <p className="py-8 text-center text-sm text-stone-500">
            Loading post.
          </p>
        ) : null}

        {state.status === "missing" ? (
          <p className="py-8 text-center text-sm text-stone-500">
            Post not found.
          </p>
        ) : null}

        {state.status === "error" ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {state.message}
          </p>
        ) : null}

        {state.status === "ready" ? (
          <PostContent
            post={state.post}
            comments={state.comments}
            onCommentCreated={loadComments}
          />
        ) : null}
      </article>
    </main>
  );
}

function PostContent({
  post,
  comments,
  onCommentCreated,
}: {
  post: Post;
  comments: Comment[];
  onCommentCreated: () => void;
}) {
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
      </footer>

      <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-stone-700">
        {post.content}
      </div>

      <section className="mt-10 border-t border-stone-200 pt-8">
        <h2 className="text-2xl font-semibold">Comments</h2>
        <div className="mt-5">
          <CommentForm postId={post.id} onCreated={onCommentCreated} />
        </div>
        {comments.length === 0 ? (
          <p className="mt-6 py-4 text-sm text-stone-500">No comments yet.</p>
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
