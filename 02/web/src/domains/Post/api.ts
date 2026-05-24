import { apiRequest, apiStreamRequest } from "@/lib/api-client";

export type Post = {
  id: number;
  author_id: number;
  title: string;
  summary: string | null;
  content: string;
  comments_count: number;
  likes_count: number;
  created_at: string;
  updated_at: string;
};

export type Comment = {
  id: number;
  author_id: number;
  post_id: number;
  content: string;
  created_at: string;
  updated_at: string;
};

export type PostCreateRequest = {
  title: string;
  summary?: string | null;
  content: string;
};

export type PostUpdateRequest = {
  title?: string;
  summary?: string | null;
  content?: string;
};

export type CommentCreateRequest = {
  content: string;
};

export type LikeResponse = {
  likes: number;
};

export async function listPostsRequest(): Promise<Post[]> {
  return apiRequest<Post[]>("/posts");
}

export async function getPostRequest(postId: number): Promise<Post> {
  return apiRequest<Post>(`/posts/${postId}`);
}

export async function createPostRequest(
  values: PostCreateRequest,
): Promise<Post> {
  return apiRequest<Post>("/posts", {
    method: "POST",
    body: values,
    auth: true,
  });
}

export async function updatePostRequest(
  postId: number,
  values: PostUpdateRequest,
): Promise<Post> {
  return apiRequest<Post>(`/posts/${postId}`, {
    method: "PATCH",
    body: values,
    auth: true,
  });
}

export async function deletePostRequest(postId: number): Promise<void> {
  return apiRequest<void>(`/posts/${postId}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function listCommentsRequest(postId: number): Promise<Comment[]> {
  return apiRequest<Comment[]>(`/posts/${postId}/comments`);
}

export async function createCommentRequest(
  postId: number,
  values: CommentCreateRequest,
): Promise<Comment> {
  return apiRequest<Comment>(`/posts/${postId}/comments`, {
    method: "POST",
    body: values,
    auth: true,
  });
}

export async function deleteCommentRequest(
  postId: number,
  commentId: number,
): Promise<void> {
  return apiRequest<void>(`/posts/${postId}/comments/${commentId}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function summarizePostRequest(
  title: string,
  content: string,
  signal?: AbortSignal,
): Promise<ReadableStreamDefaultReader<Uint8Array>> {
  return apiStreamRequest("/posts/summary", {
    method: "POST",
    body: { title, content },
    auth: true,
    signal,
  });
}

export async function likePostRequest(postId: number): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(`/posts/${postId}/like`, {
    method: "PUT",
    auth: true,
  });
}

export async function unlikePostRequest(postId: number): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(`/posts/${postId}/like`, {
    method: "DELETE",
    auth: true,
  });
}

export async function likeCommentRequest(
  postId: number,
  commentId: number,
): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(
    `/posts/${postId}/comments/${commentId}/like`,
    { method: "PUT", auth: true },
  );
}

export async function unlikeCommentRequest(
  postId: number,
  commentId: number,
): Promise<LikeResponse> {
  return apiRequest<LikeResponse>(
    `/posts/${postId}/comments/${commentId}/like`,
    { method: "DELETE", auth: true },
  );
}
