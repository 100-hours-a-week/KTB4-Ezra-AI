"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PostCard } from "@/domains/Post/components/post-card";
import { articlePosts } from "@/domains/Post/data/article-posts";
import { useMemo, useState } from "react";

const ALL_TAGS_FILTER = "All";

const sortOptions = [
  { label: "Recently", value: "recent" },
  { label: "Most liked", value: "likes" },
  { label: "Most commented", value: "comments" },
  { label: "Title A-Z", value: "title" },
] as const;

type SortOption = (typeof sortOptions)[number]["value"];

export function PostFeed() {
  const [selectedTag, setSelectedTag] = useState(ALL_TAGS_FILTER);
  const [sortOption, setSortOption] = useState<SortOption>("recent");

  const tags = useMemo(
    () => [
      ALL_TAGS_FILTER,
      ...Array.from(new Set(articlePosts.flatMap((post) => post.tags))).sort(),
    ],
    [],
  );

  const visiblePosts = useMemo(() => {
    const filteredPosts =
      selectedTag === ALL_TAGS_FILTER
        ? articlePosts
        : articlePosts.filter((post) => post.tags.includes(selectedTag));

    return [...filteredPosts].sort((firstPost, secondPost) => {
      switch (sortOption) {
        case "recent":
          return (
            Date.parse(secondPost.createdAt) - Date.parse(firstPost.createdAt)
          );
        case "title":
          return firstPost.title.localeCompare(secondPost.title);
        case "comments":
          return secondPost.comments - firstPost.comments;
        case "likes":
          return secondPost.likes - firstPost.likes;
      }
    });
  }, [selectedTag, sortOption]);

  return (
    <main className="overflow-y-auto px-5 py-8 text-stone-950 sm:px-8">
      <section className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 pb-5">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const isSelected = selectedTag === tag;

              return (
                <Button
                  className="rounded-full"
                  key={tag}
                  size="sm"
                  type="button"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => setSelectedTag(tag)}
                >
                  {tag}
                </Button>
              );
            })}
          </div>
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

        <div className="divide-y divide-stone-200 border-y border-stone-200">
          {visiblePosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </main>
  );
}
