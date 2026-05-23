from fastapi import Depends, HTTPException

from app.domains.posts.repository import (
    PostRepository,
    PostCreateValues,
    PostUpdateValues,
    get_post_repository,
)
from app.domains.posts.schema import PostCreateDto, PostUpdateDto
from app.domains.users.model import User


class PostService:
    def __init__(self, post_repository: PostRepository):
        self.post_repository = post_repository

    def get_posts(self):
        return self.post_repository.get_posts()

    def get_post(self, post_id: int):
        post = self.post_repository.get_post(post_id)
        if post is None:
            raise HTTPException(404)
        return post

    def create_post(self, author: User, dto: PostCreateDto):
        values = PostCreateValues(
            author=author,
            title=dto.title,
            summary=dto.summary,
            content=dto.content,
        )
        return self.post_repository.create_post(values)

    def update_post(self, post_id: int, author: User, dto: PostUpdateDto):
        post = self.get_post(post_id)
        if post.author.id != author.id:
            raise HTTPException(403)

        values = PostUpdateValues.model_validate(dto)
        try:
            updated = self.post_repository.update_post(post_id, values)
        except Exception:
            raise HTTPException(409)
        if updated is None:
            raise HTTPException(404)
        return updated

    def delete_post(self, post_id: int, author: User) -> None:
        post = self.get_post(post_id)
        if post.author.id != author.id:
            raise HTTPException(403)
        if not self.post_repository.delete_post(post_id):
            raise HTTPException(404)


def get_post_service(
    post_repository: PostRepository = Depends(get_post_repository),
) -> PostService:
    return PostService(post_repository)
