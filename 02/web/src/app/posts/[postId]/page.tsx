import { PostPage } from "@/domains/Post/containers/post-page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type PostDetailRouteParams = Promise<{
  postId: string;
}>;

export const metadata: Metadata = {
  title: "Post | Education Community",
};

export default async function Page({
  params,
}: {
  params: PostDetailRouteParams;
}) {
  const { postId } = await params;
  const numericPostId = Number(postId);
  if (!Number.isInteger(numericPostId) || numericPostId <= 0) {
    notFound();
  }

  return <PostPage postId={numericPostId} />;
}
