from fastapi import APIRouter, Depends, status
from fastapi.responses import StreamingResponse

from app.core.auth import get_current_user
from app.domains.posts.schema import (
    PostResponseDto,
    PostCreateDto,
    PostUpdateDto,
    PostSummarizeDto,
)
from app.domains.posts.service import PostService, get_post_service
from app.domains.users.model import User

router = APIRouter()


@router.get("/posts")
def get_all_posts(
    post_service: PostService = Depends(get_post_service),
) -> list[PostResponseDto]:
    posts = post_service.get_posts()
    return [PostResponseDto.model_validate(post) for post in posts]


@router.post("/posts")
def create_post(
    request: PostCreateDto,
    user: User = Depends(get_current_user),
    post_service: PostService = Depends(get_post_service),
):
    post = post_service.create_post(user, request)
    return PostResponseDto.model_validate(post)


@router.get("/posts/{post_id}")
def get_post(post_id: int, post_service: PostService = Depends(get_post_service)):
    post = post_service.get_post(post_id)
    return PostResponseDto.model_validate(post)


@router.patch("/posts/{post_id}")
def update_post(
    post_id: int,
    request: PostUpdateDto,
    user: User = Depends(get_current_user),
    post_service: PostService = Depends(get_post_service),
) -> PostResponseDto:
    post = post_service.update_post(post_id, user, request)
    return PostResponseDto.model_validate(post)


@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: int,
    user: User = Depends(get_current_user),
    post_service: PostService = Depends(get_post_service),
) -> None:
    post_service.delete_post(post_id, user)


@router.post("/posts/summary", response_class=StreamingResponse)
async def summarize_post(
    request: PostSummarizeDto,
    user: User = Depends(get_current_user),
    post_service: PostService = Depends(get_post_service),
):
    return StreamingResponse(
        post_service.summarize_post(user, request),
        media_type="text/plain",
    )

