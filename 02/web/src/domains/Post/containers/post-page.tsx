import { Button } from "@/components/ui/button";
import { CommentCard } from "@/domains/Post/components/comment-card";
import { CommentForm } from "@/domains/Post/components/comment-form";
import { LikeButton } from "@/domains/Post/components/like-button";
import { getArticlePostById } from "@/domains/Post/data/article-posts";
import { getCommentsByPostId } from "@/domains/Post/data/post-comments";
import { formatArticleDate } from "@/domains/Post/utils/format-article-date";
import {
  ArrowLeft,
  CalendarDays,
  MessageCircle,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export function PostPage({ postId }: { postId: string }) {
  const post = getArticlePostById(postId);

  if (!post) {
    notFound();
  }

  const comments = getCommentsByPostId(post.id);

  return (
    <main className="min-h-screen px-5 py-8 text-stone-950 sm:px-8">
      <article className="mx-auto w-full max-w-2xl">
        <Button asChild className="mb-8" variant="outline">
          <Link href="/">
            <ArrowLeft aria-hidden="true" size={16} />
            Back
          </Link>
        </Button>

        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              className="rounded-full border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-600"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>

        <h1 className="mt-5 text-4xl font-semibold leading-tight">
          {post.title}
        </h1>
        <p className="mt-4 break-words text-lg leading-8 text-stone-600">
          {post.summary}
        </p>

        <footer className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-stone-200 py-4 text-sm text-stone-500">
          <time
            className="inline-flex items-center gap-1.5"
            dateTime={post.createdAt}
          >
            <CalendarDays aria-hidden="true" size={16} />
            {formatArticleDate(post.createdAt)}
          </time>
          <span className="inline-flex items-center gap-1.5">
            <UserRound aria-hidden="true" size={16} />
            {post.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle aria-hidden="true" size={16} />
            {comments.length} comments
          </span>
          <LikeButton
            className="-ml-2"
            initialLikes={post.likes}
            targetLabel={post.title}
          />
        </footer>

        <div className="mt-8 space-y-6 text-base leading-8 text-stone-700">
          {post.content.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <section className="mt-10 border-t border-stone-200 pt-8">
          <h2 className="text-2xl font-semibold">Comments</h2>
          <div className="mt-5">
            <CommentForm />
          </div>
          <div className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
            {comments.map((comment) => (
              <CommentCard comment={comment} key={comment.id} />
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
