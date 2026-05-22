from fastapi import Depends

from app.domains.comments.repository import CommentRepository, get_comment_repository
from app.domains.likes.repository import LikeRepository, get_like_repository
from app.domains.posts.repository import PostRepository, get_post_repository
from app.domains.users.model import User


class LikeService:
    def __init__(
        self,
        like_repository: LikeRepository,
        post_repository: PostRepository,
        comment_repository: CommentRepository,
    ):
        self.like_repository = like_repository
        self.post_repository = post_repository
        self.comment_repository = comment_repository

    def like_post(self, post_id: int, user: User) -> int:
        self.post_repository.get_post(post_id)
        return self.like_repository.like_post(post_id, user.id)

    def unlike_post(self, post_id: int, user: User) -> int:
        self.post_repository.get_post(post_id)
        return self.like_repository.unlike_post(post_id, user.id)

    def like_comment(self, post_id: int, comment_id: int, user: User) -> int:
        self.comment_repository.get_comment(post_id, comment_id)
        return self.like_repository.like_comment(comment_id, user.id)

    def unlike_comment(self, post_id: int, comment_id: int, user: User) -> int:
        self.comment_repository.get_comment(post_id, comment_id)
        return self.like_repository.unlike_comment(comment_id, user.id)


def get_like_service(
    like_repository: LikeRepository = Depends(get_like_repository),
    post_repository: PostRepository = Depends(get_post_repository),
    comment_repository: CommentRepository = Depends(get_comment_repository),
) -> LikeService:
    return LikeService(like_repository, post_repository, comment_repository)
