"use client";

import { Button } from "@/components/ui/button";
import {
  likeCommentRequest,
  likePostRequest,
  unlikeCommentRequest,
  unlikePostRequest,
} from "@/domains/Post/api";
import { useCurrentUser } from "@/domains/Auth/hooks/use-current-user";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useState } from "react";

export type LikeTarget =
  | { kind: "post"; postId: number }
  | { kind: "comment"; postId: number; commentId: number };

type LikeButtonProps = {
  target: LikeTarget;
  targetLabel: string;
  initialLikes?: number;
  className?: string;
};

function formatLikeCount(likes: number) {
  return `${likes} ${likes === 1 ? "like" : "likes"}`;
}

async function toggleLike(target: LikeTarget, isLiked: boolean) {
  if (target.kind === "post") {
    return isLiked
      ? unlikePostRequest(target.postId)
      : likePostRequest(target.postId);
  }
  return isLiked
    ? unlikeCommentRequest(target.postId, target.commentId)
    : likeCommentRequest(target.postId, target.commentId);
}

export function LikeButton({
  target,
  targetLabel,
  initialLikes = 0,
  className,
}: LikeButtonProps) {
  const currentUser = useCurrentUser();
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [isPending, setIsPending] = useState(false);

  const isAuthenticated = currentUser.status === "authenticated";
  const disabled = !isAuthenticated || isPending;

  const handleClick = async () => {
    if (disabled) return;
    setIsPending(true);
    try {
      const response = await toggleLike(target, isLiked);
      setIsLiked((value) => !value);
      setLikes(response.likes);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Button
      aria-label={isLiked ? `Unlike ${targetLabel}` : `Like ${targetLabel}`}
      aria-pressed={isLiked}
      className={cn(
        "h-8 px-2 text-stone-500 hover:text-stone-950",
        isLiked && "text-stone-950",
        className,
      )}
      disabled={disabled}
      size="sm"
      type="button"
      variant="ghost"
      onClick={handleClick}
    >
      <Heart
        aria-hidden="true"
        className={cn("size-4", isLiked && "fill-stone-900 text-stone-900")}
      />
      {formatLikeCount(likes)}
    </Button>
  );
}
