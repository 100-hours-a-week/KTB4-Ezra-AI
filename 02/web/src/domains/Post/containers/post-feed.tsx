"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listPostsRequest, type Post } from "@/domains/Post/api";
import { PostCard } from "@/domains/Post/components/post-card";
import { useEffect, useMemo, useState } from "react";

const sortOptions = [
  { label: "Recently", value: "recent" },
  { label: "Title A-Z", value: "title" },
] as const;

type SortOption = (typeof sortOptions)[number]["value"];

type FeedState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; posts: Post[] };

export function PostFeed() {
  const [feedState, setFeedState] = useState<FeedState>({ status: "loading" });
  const [sortOption, setSortOption] = useState<SortOption>("recent");

  useEffect(() => {
    let cancelled = false;
    listPostsRequest()
      .then((posts) => {
        if (cancelled) return;
        setFeedState({ status: "ready", posts });
      })
      .catch(() => {
        if (cancelled) return;
        setFeedState({
          status: "error",
          message: "Could not load posts. Please try again.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visiblePosts = useMemo(() => {
    if (feedState.status !== "ready") return [];
    return [...feedState.posts].sort((a, b) => {
      switch (sortOption) {
        case "recent":
          return Date.parse(b.created_at) - Date.parse(a.created_at);
        case "title":
          return a.title.localeCompare(b.title);
      }
    });
  }, [feedState, sortOption]);

  return (
    <main className="overflow-y-auto px-5 py-8 text-stone-950 sm:px-8">
      <section className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex flex-wrap items-end justify-end gap-4 pb-5">
          <Select
            value={sortOption}
            onValueChange={(value) => setSortOption(value as SortOption)}
          >
            <SelectTrigger aria-label="Sort posts">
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

        {feedState.status === "loading" ? (
          <p className="py-8 text-center text-sm text-stone-500">
            Loading posts.
          </p>
        ) : null}

        {feedState.status === "error" ? (
          <p
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {feedState.message}
          </p>
        ) : null}

        {feedState.status === "ready" ? (
          visiblePosts.length === 0 ? (
            <p className="py-8 text-center text-sm text-stone-500">
              No posts yet.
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
