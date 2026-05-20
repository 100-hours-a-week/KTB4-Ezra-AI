import type { ArticlePost } from "@/domains/Post/types";

export const articlePosts: ArticlePost[] = [
  {
    id: "post-product-roadmap",
    title: "Building a roadmap that teams can actually follow",
    summary:
      "A practical look at keeping priorities clear, limiting active work, and making roadmap changes visible before they become delivery risk.",
    tags: ["Product", "Planning", "Team"],
    author: "Mina Park",
    createdAt: "2026-05-17",
    comments: 18,
    likes: 124,
    content: [
      "A useful roadmap is not a promise that every item will ship exactly as written. It is a shared operating model for what matters, why it matters, and what tradeoffs the team is making right now.",
      "The clearest roadmaps keep active work limited. When every idea appears urgent, product, design, and engineering lose the ability to reason about sequencing. A shorter active list creates room for better delivery decisions.",
      "Roadmap changes should be visible before they become delivery risk. When priorities shift, teams need the context early enough to adjust scope, reset expectations, and protect the work that still matters.",
    ],
  },
  {
    id: "post-design-systems",
    title: "Design systems are only useful when adoption is easy",
    summary:
      "Reusable components help most when they reduce decisions for product teams without forcing every screen into the same shape.",
    tags: ["Design", "Frontend"],
    author: "Daniel Kim",
    createdAt: "2026-05-12",
    comments: 9,
    likes: 87,
    content: [
      "A design system earns trust when it makes common product work easier. Teams adopt components that save time, reduce ambiguity, and still leave enough flexibility for the product surface they are building.",
      "Documentation matters, but good defaults matter more. If a button, field, or card needs a long explanation before it can be used correctly, the component is pushing complexity onto every caller.",
      "The best systems evolve close to real screens. Patterns should be extracted from repeated needs, not imagined in isolation and then forced back into product work later.",
    ],
  },
  {
    id: "post-user-feedback",
    title: "Turning user feedback into sharper product decisions",
    summary:
      "A simple method for separating loud feedback from repeated signal, then turning that signal into work the team can prioritize.",
    tags: ["Research", "Insights"],
    author: "Hannah Lee",
    createdAt: "2026-05-18",
    comments: 27,
    likes: 203,
    content: [
      "Feedback gets easier to use when the team separates volume from intensity. A single strong complaint can reveal a real problem, but repeated patterns across users usually deserve a different level of attention.",
      "Good synthesis names the user goal behind the request. Users often describe the surface they want changed, while the product team needs to understand the job that is currently blocked.",
      "Once the pattern is clear, the next step is making the decision explicit. The team should know whether the feedback changes priority, changes scope, or simply adds useful context for later.",
    ],
  },
  {
    id: "post-release-quality",
    title: "Release quality starts before the release branch",
    summary:
      "Small review habits, narrow acceptance criteria, and clear ownership catch more issues than a long checklist at the end.",
    tags: ["Engineering", "Quality"],
    author: "Joon Choi",
    createdAt: "2026-05-14",
    comments: 14,
    likes: 156,
    content: [
      "Release quality is usually decided before the release branch exists. The smallest useful checks happen while the work is still easy to change and the product intent is fresh in everyone's mind.",
      "Narrow acceptance criteria make review sharper. When the expected behavior is concrete, reviewers can focus on whether the implementation supports the real workflow instead of guessing what success means.",
      "Ownership also matters. Every risky path should have someone responsible for understanding it end to end, especially when the work crosses UI, data, and operational boundaries.",
    ],
  },
  {
    id: "post-metrics",
    title: "Choosing metrics that change behavior",
    summary:
      "Metrics should make tradeoffs easier to see. If a dashboard does not change a decision, it may not deserve the team's attention.",
    tags: ["Analytics", "Strategy"],
    author: "Sara Moon",
    createdAt: "2026-05-09",
    comments: 11,
    likes: 98,
    content: [
      "A useful metric changes what the team does next. It helps explain whether a product decision is working, where attention is needed, and which tradeoffs are becoming too expensive.",
      "Dashboards become noisy when every available number is treated as equally important. A smaller set of metrics makes it easier to notice movement and connect that movement to product choices.",
      "The strongest metrics are paired with a decision rule. Before tracking something, teams should know what they will do if the number rises, falls, or stays flat.",
    ],
  },
  {
    id: "post-frontend-performance",
    title: "Frontend performance work that users can feel",
    summary:
      "Focus on the moments where the interface blocks intent: initial load, interaction feedback, and the transitions users repeat every day.",
    tags: ["Frontend", "Performance"],
    author: "Alex Han",
    createdAt: "2026-05-16",
    comments: 22,
    likes: 181,
    content: [
      "Frontend performance work is most valuable when users can feel the difference. A technically impressive optimization matters less if it does not improve a moment where the interface blocks intent.",
      "Initial load, interaction feedback, and repeated transitions are usually the best places to start. These moments define whether the product feels responsive during everyday use.",
      "Performance also needs ownership after launch. Measurements should stay close to the screens and workflows they describe, so regressions are caught while the team still has context.",
    ],
  },
];

export function getArticlePostById(postId: string) {
  return articlePosts.find((post) => post.id === postId);
}
