import type { PostComment } from "@/domains/Post/types";

export const postComments: PostComment[] = [
  {
    id: "comment-roadmap-1",
    postId: "post-product-roadmap",
    author: "Grace Kim",
    createdAt: "2026-05-18",
    content:
      "The point about limiting active work is the one our team keeps relearning. A smaller roadmap has made tradeoffs much easier to explain.",
    likes: 12,
  },
  {
    id: "comment-roadmap-2",
    postId: "post-product-roadmap",
    author: "Min Lee",
    createdAt: "2026-05-19",
    content:
      "I like treating roadmap changes as communication work, not only planning work. That distinction matters.",
    likes: 8,
  },
  {
    id: "comment-design-1",
    postId: "post-design-systems",
    author: "Yuna Chae",
    createdAt: "2026-05-13",
    content:
      "Good defaults are underrated. Teams should not need to read a long doc before using the simplest component correctly.",
    likes: 6,
  },
  {
    id: "comment-feedback-1",
    postId: "post-user-feedback",
    author: "Chris Oh",
    createdAt: "2026-05-18",
    content:
      "Separating intensity from repeated signal is a useful framing. It helps avoid overreacting to the loudest request.",
    likes: 15,
  },
  {
    id: "comment-feedback-2",
    postId: "post-user-feedback",
    author: "Eun Park",
    createdAt: "2026-05-19",
    content:
      "The decision rule at the end is what makes research operational instead of just informative.",
    likes: 11,
  },
  {
    id: "comment-release-1",
    postId: "post-release-quality",
    author: "Leo Han",
    createdAt: "2026-05-15",
    content:
      "Narrow acceptance criteria have reduced so much review ambiguity for us. The implementation discussion gets sharper.",
    likes: 9,
  },
  {
    id: "comment-metrics-1",
    postId: "post-metrics",
    author: "Nari Jung",
    createdAt: "2026-05-10",
    content:
      "A metric without a decision rule tends to become dashboard decoration. This captures the problem well.",
    likes: 7,
  },
  {
    id: "comment-performance-1",
    postId: "post-frontend-performance",
    author: "David Shin",
    createdAt: "2026-05-17",
    content:
      "Repeated transitions are easy to ignore in performance work, but they are exactly where users build their impression of quality.",
    likes: 13,
  },
];

export function getCommentsByPostId(postId: string) {
  return postComments.filter((comment) => comment.postId === postId);
}
