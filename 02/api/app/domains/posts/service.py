from fastapi import Depends, HTTPException
from httpx import AsyncClient
import os
import json

from app.domains.posts.repository import (
    PostRepository,
    PostCreateValues,
    PostUpdateValues,
    get_post_repository,
)
from app.domains.posts.schema import PostCreateDto, PostUpdateDto, PostSummarizeDto
from app.domains.users.model import User


class PostService:
    def __init__(self, fetcher: AsyncClient, post_repository: PostRepository):
        self.fetcher = fetcher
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

    async def summarize_post(self, author: User, dto: PostSummarizeDto):
        host = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com")
        model = os.environ.get("OPENAI_DEFAULT_MODEL", "gpt-5.4-nano")
        url = f"{host}/v1/chat/completions"
        payload: dict[str, object] = {
            "model": model,
            "messages": [
                {
                    "role": "system",
                    "content": "You are a Korean Writing Curator. Summarize the following content for readers in two or three sentences of Korean without line feeds.",
                },
                {
                    "role": "user",
                    "content": f"Writing of {author.nickname}\n\nTitle: {dto.title}\nContent: {dto.content}",
                },
            ],
            "stream": True,
        }
        try:
            async with self.fetcher.stream("POST", url, json=payload) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if not line.startswith("data: "):
                        continue

                    data_str = line[len("data: ") :]
                    if data_str.strip() == "[DONE]":
                        break

                    data_json = json.loads(data_str)
                    content = data_json["choices"][0]["delta"].get("content")
                    if content:
                        yield content
        except Exception:
            return


async def get_http_client():
    async with AsyncClient(timeout=60.0) as client:
        yield client


def get_post_service(
    fetcher: AsyncClient = Depends(get_http_client),
    post_repository: PostRepository = Depends(get_post_repository),
) -> PostService:
    return PostService(fetcher, post_repository)
