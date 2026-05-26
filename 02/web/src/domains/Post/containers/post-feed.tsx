"use client";

import { listPostsRequest } from "@/domains/Post/api";
import { PostCard } from "@/domains/Post/components/post-card";
import { useMemo } from "react";
import useSWR from "swr";

export function PostFeed() {
  const { data: posts, error, isLoading } = useSWR("/posts", listPostsRequest);

  const visiblePosts = useMemo(() => {
    if (!posts) return [];
    return [...posts].sort(
      (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
    );
  }, [posts]);

  return (
    <main className="overflow-y-auto px-5 py-8 text-stone-950 sm:px-8">
      <section className="mx-auto w-full max-w-2xl">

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
            <div className="post-feed-list divide-y divide-stone-200 border-y border-stone-200">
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
