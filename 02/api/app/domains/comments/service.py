from fastapi import Depends, HTTPException

from app.domains.comments.repository import (
    CommentCreateValues,
    CommentRepository,
    CommentUpdateValues,
    get_comment_repository,
)
from app.domains.comments.schema import CommentCreateDto, CommentUpdateDto
from app.domains.posts.repository import PostRepository, get_post_repository
from app.domains.users.model import User


class CommentService:
    def __init__(
        self,
        comment_repository: CommentRepository,
        post_repository: PostRepository,
    ):
        self.comment_repository = comment_repository
        self.post_repository = post_repository

    def get_comments(self, post_id: int):
        self._get_post_or_raise(post_id)
        return self.comment_repository.get_comments(post_id)

    def create_comment(self, post_id: int, author: User, dto: CommentCreateDto):
        self._get_post_or_raise(post_id)
        values = CommentCreateValues(
            author=author,
            post_id=post_id,
            content=dto.content,
        )
        return self.comment_repository.create_comment(values)

    def update_comment(
        self,
        post_id: int,
        comment_id: int,
        author: User,
        dto: CommentUpdateDto,
    ):
        comment = self._get_comment_or_raise(post_id, comment_id)
        if comment.author_id != author.id:
            raise HTTPException(403)

        values = CommentUpdateValues.model_validate(dto)
        try:
            updated = self.comment_repository.update_comment(
                post_id,
                comment_id,
                values,
            )
        except Exception:
            raise HTTPException(409)
        if updated is None:
            raise HTTPException(404)
        return updated

    def delete_comment(self, post_id: int, comment_id: int, author: User) -> None:
        comment = self._get_comment_or_raise(post_id, comment_id)
        if comment.author_id != author.id:
            raise HTTPException(403)
        if not self.comment_repository.delete_comment(post_id, comment_id):
            raise HTTPException(404)

    def _get_post_or_raise(self, post_id: int):
        post = self.post_repository.get_post(post_id)
        if post is None:
            raise HTTPException(404)
        return post

    def _get_comment_or_raise(self, post_id: int, comment_id: int):
        self._get_post_or_raise(post_id)
        comment = self.comment_repository.get_comment(post_id, comment_id)
        if comment is None:
            raise HTTPException(404)
        return comment


def get_comment_service(
    comment_repository: CommentRepository = Depends(get_comment_repository),
    post_repository: PostRepository = Depends(get_post_repository),
) -> CommentService:
    return CommentService(comment_repository, post_repository)
