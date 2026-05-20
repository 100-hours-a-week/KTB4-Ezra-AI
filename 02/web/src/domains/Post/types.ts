export type ArticlePost = {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  author: string;
  createdAt: string;
  comments: number;
  likes: number;
  content: string[];
};

export type PostComment = {
  id: string;
  postId: string;
  author: string;
  createdAt: string;
  content: string;
  likes: number;
};

export type NewPostFormValues = {
  title: string;
  summary: string;
  tags: string;
  content: string;
};

export type CommentFormValues = {
  content: string;
};
