"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useState } from "react";

type LikeButtonProps = {
  initialLikes: number;
  targetLabel: string;
  className?: string;
};

function formatLikeCount(likes: number) {
  return `${likes} ${likes === 1 ? "like" : "likes"}`;
}

export function LikeButton({
  initialLikes,
  targetLabel,
  className,
}: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(false);
  const likeCount = initialLikes + (isLiked ? 1 : 0);

  return (
    <Button
      aria-label={isLiked ? `Unlike ${targetLabel}` : `Like ${targetLabel}`}
      aria-pressed={isLiked}
      className={cn(
        "h-8 px-2 text-stone-500 hover:text-stone-950",
        isLiked && "text-stone-950",
        className,
      )}
      size="sm"
      type="button"
      variant="ghost"
      onClick={() => setIsLiked((currentValue) => !currentValue)}
    >
      <Heart
        aria-hidden="true"
        className={cn("size-4", isLiked && "fill-stone-900 text-stone-900")}
      />
      {formatLikeCount(likeCount)}
    </Button>
  );
}
