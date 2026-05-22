from fastapi import APIRouter, Depends

from app.core.auth import get_current_user
from app.domains.likes.schema import LikeResponseDto
from app.domains.likes.service import LikeService, get_like_service
from app.domains.users.model import User

router = APIRouter()


@router.put("/posts/{post_id}/like")
def like_post(
    post_id: int,
    user: User = Depends(get_current_user),
    like_service: LikeService = Depends(get_like_service),
) -> LikeResponseDto:
    likes = like_service.like_post(post_id, user)
    return LikeResponseDto(likes=likes)


@router.delete("/posts/{post_id}/like")
def unlike_post(
    post_id: int,
    user: User = Depends(get_current_user),
    like_service: LikeService = Depends(get_like_service),
) -> LikeResponseDto:
    likes = like_service.unlike_post(post_id, user)
    return LikeResponseDto(likes=likes)


@router.put("/posts/{post_id}/comments/{comment_id}/like")
def like_comment(
    post_id: int,
    comment_id: int,
    user: User = Depends(get_current_user),
    like_service: LikeService = Depends(get_like_service),
) -> LikeResponseDto:
    likes = like_service.like_comment(post_id, comment_id, user)
    return LikeResponseDto(likes=likes)


@router.delete("/posts/{post_id}/comments/{comment_id}/like")
def unlike_comment(
    post_id: int,
    comment_id: int,
    user: User = Depends(get_current_user),
    like_service: LikeService = Depends(get_like_service),
) -> LikeResponseDto:
    likes = like_service.unlike_comment(post_id, comment_id, user)
    return LikeResponseDto(likes=likes)
