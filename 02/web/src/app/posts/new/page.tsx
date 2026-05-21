import { NewPostPage } from "@/domains/Post/containers/new-post-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create new post | Education Community",
  description: "Create a new community post.",
};

export default function Page() {
  return <NewPostPage />;
}
