import {
  articlePosts,
  getArticlePostById,
} from "@/domains/Post/data/article-posts";
import { PostPage } from "@/domains/Post/containers/post-page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type PostDetailRouteParams = Promise<{
  postId: string;
}>;

export function generateStaticParams() {
  return articlePosts.map((post) => ({
    postId: post.id,
  }));
}

export function generateMetadata({
  params,
}: {
  params: PostDetailRouteParams;
}): Promise<Metadata> {
  return params.then(({ postId }) => {
    const post = getArticlePostById(postId);

    if (!post) {
      return {
        title: "Post not found | Education Community",
      };
    }

    return {
      title: `${post.title} | Education Community`,
      description: post.summary,
    };
  });
}

export default async function Page({
  params,
}: {
  params: PostDetailRouteParams;
}) {
  const { postId } = await params;

  if (!getArticlePostById(postId)) {
    notFound();
  }

  return <PostPage postId={postId} />;
}
