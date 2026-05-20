import { LikeButton } from "@/domains/Post/components/like-button";
import type { ArticlePost } from "@/domains/Post/types";
import { formatArticleDate } from "@/domains/Post/utils/format-article-date";
import { CalendarDays, MessageCircle, UserRound } from "lucide-react";
import Link from "next/link";

export function PostCard({ post }: { post: ArticlePost }) {
  return (
    <article className="bg-stone-100 px-1 py-7 sm:px-2">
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

      <h2 className="mt-4 text-2xl font-semibold leading-tight transition hover:text-stone-600">
        <Link href={`/posts/${post.id}`}>{post.title}</Link>
      </h2>
      <p className="mt-3 break-words leading-7 text-stone-600">
        {post.summary}
      </p>

      <footer className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-stone-500">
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
          {post.comments} comments
        </span>
        <LikeButton initialLikes={post.likes} targetLabel={post.title} />
      </footer>
    </article>
  );
}
