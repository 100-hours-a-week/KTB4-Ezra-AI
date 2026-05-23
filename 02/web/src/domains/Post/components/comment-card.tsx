import type { Comment } from "@/domains/Post/api";
import { LikeButton } from "@/domains/Post/components/like-button";
import { formatArticleDate } from "@/domains/Post/utils/format-article-date";
import { CalendarDays } from "lucide-react";

export function CommentCard({ comment }: { comment: Comment }) {
  return (
    <article className="bg-stone-100 py-5">
      <div className="flex flex-wrap items-center justify-between gap-y-2 text-sm text-stone-500">
        <LikeButton
          className="-ml-2"
          target={{
            kind: "comment",
            postId: comment.post_id,
            commentId: comment.id,
          }}
          targetLabel="this comment"
        />
        <time
          className="inline-flex items-center gap-1.5"
          dateTime={comment.created_at}
        >
          <CalendarDays aria-hidden="true" size={16} />
          {formatArticleDate(comment.created_at)}
        </time>
      </div>
      <p className="mt-3 wrap-break-word leading-7 text-stone-700">
        {comment.content}
      </p>
    </article>
  );
}
