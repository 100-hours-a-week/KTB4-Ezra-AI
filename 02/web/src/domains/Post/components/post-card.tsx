import type { Post } from "@/domains/Post/api";
import { LikeButton } from "@/domains/Post/components/like-button";
import { formatArticleDate } from "@/domains/Post/utils/format-article-date";
import { CalendarDays } from "lucide-react";
import Link from "next/link";

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="bg-stone-100 px-1 py-7 sm:px-2">
      <h2 className="text-2xl font-semibold leading-tight transition hover:text-stone-600">
        <Link href={`/posts/${post.id}`}>{post.title}</Link>
      </h2>
      {post.summary ? (
        <p className="mt-3 break-words leading-7 text-stone-600">
          {post.summary}
        </p>
      ) : null}

      <footer className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-stone-500">
        <time
          className="inline-flex items-center gap-1.5"
          dateTime={post.created_at}
        >
          <CalendarDays aria-hidden="true" size={16} />
          {formatArticleDate(post.created_at)}
        </time>
        <LikeButton
          target={{ kind: "post", postId: post.id }}
          targetLabel={post.title}
        />
      </footer>
    </article>
  );
}
