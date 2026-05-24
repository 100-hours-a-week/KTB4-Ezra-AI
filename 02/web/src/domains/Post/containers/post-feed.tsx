"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listPostsRequest } from "@/domains/Post/api";
import { PostCard } from "@/domains/Post/components/post-card";
import { useMemo, useState } from "react";
import useSWR from "swr";

const sortOptions = [
  { label: "최신순", value: "recent" },
  { label: "좋아요순", value: "liked" },
  { label: "제목순", value: "title" },
] as const;

type SortOption = (typeof sortOptions)[number]["value"];

export function PostFeed() {
  const { data: posts, error, isLoading } = useSWR("/posts", listPostsRequest);
  const [sortOption, setSortOption] = useState<SortOption>("recent");

  const visiblePosts = useMemo(() => {
    if (!posts) return [];
    return [...posts].sort((a, b) => {
      switch (sortOption) {
        case "recent":
          return Date.parse(b.created_at) - Date.parse(a.created_at);
        case "liked":
          return b.likes_count - a.likes_count;
        case "title":
          return a.title.localeCompare(b.title);
      }
    });
  }, [posts, sortOption]);

  return (
    <main className="overflow-y-auto px-5 py-8 text-stone-950 sm:px-8">
      <section className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex flex-wrap items-end justify-end gap-4 pb-5">
          <Select
            value={sortOption}
            onValueChange={(value) => setSortOption(value as SortOption)}
          >
            <SelectTrigger aria-label="게시글 정렬">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <p className="py-8 text-center text-sm text-stone-500">
            게시글을 불러오는 중.
          </p>
        ) : null}

        {error && !posts ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            게시글을 불러올 수 없습니다. 다시 시도해 주세요.
          </p>
        ) : null}

        {posts ? (
          visiblePosts.length === 0 ? (
            <p className="py-8 text-center text-sm text-stone-500">
              아직 게시글이 없습니다.
            </p>
          ) : (
            <div className="divide-y divide-stone-200 border-y border-stone-200">
              {visiblePosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )
        ) : null}
      </section>
    </main>
  );
}
