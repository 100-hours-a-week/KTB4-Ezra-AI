import { LikeButton } from "@/domains/Post/components/like-button";
import type { PostComment } from "@/domains/Post/types";
import { formatArticleDate } from "@/domains/Post/utils/format-article-date";
import { CalendarDays, UserRound } from "lucide-react";

export function CommentCard({ comment }: { comment: PostComment }) {
  return (
    <article className="bg-stone-100 py-5">
      <div className="flex flex-wrap justify-between items-center gap-y-2 text-sm text-stone-500">
        <div className="flex flex-wrap items-center gap-x-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
            <UserRound aria-hidden="true" size={16} />
            {comment.author}
          </span>
          <LikeButton
            className="-ml-2"
            initialLikes={comment.likes}
            targetLabel={`comment by ${comment.author}`}
          />
        </div>
        <time
          className="inline-flex items-center gap-1.5"
          dateTime={comment.createdAt}
        >
          <CalendarDays aria-hidden="true" size={16} />
          {formatArticleDate(comment.createdAt)}
        </time>
      </div>
      <p className="mt-3 wrap-break-word leading-7 text-stone-700">
        {comment.content}
      </p>
    </article>
  );
}
