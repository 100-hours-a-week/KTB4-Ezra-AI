from fastapi import APIRouter, Depends, status

from app.core.auth import get_current_user
from app.domains.comments.schema import (
    CommentCreateDto,
    CommentResponseDto,
    CommentUpdateDto,
)
from app.domains.comments.service import CommentService, get_comment_service
from app.domains.users.model import User

router = APIRouter()


@router.get("/posts/{post_id}/comments")
def get_comments(
    post_id: int,
    comment_service: CommentService = Depends(get_comment_service),
) -> list[CommentResponseDto]:
    comments = comment_service.get_comments(post_id)
    return [CommentResponseDto.model_validate(comment) for comment in comments]


@router.post("/posts/{post_id}/comments")
def create_comment(
    post_id: int,
    request: CommentCreateDto,
    user: User = Depends(get_current_user),
    comment_service: CommentService = Depends(get_comment_service),
) -> CommentResponseDto:
    comment = comment_service.create_comment(post_id, user, request)
    return CommentResponseDto.model_validate(comment)


@router.patch("/posts/{post_id}/comments/{comment_id}")
def update_comment(
    post_id: int,
    comment_id: int,
    request: CommentUpdateDto,
    user: User = Depends(get_current_user),
    comment_service: CommentService = Depends(get_comment_service),
) -> CommentResponseDto:
    comment = comment_service.update_comment(post_id, comment_id, user, request)
    return CommentResponseDto.model_validate(comment)


@router.delete(
    "/posts/{post_id}/comments/{comment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_comment(
    post_id: int,
    comment_id: int,
    user: User = Depends(get_current_user),
    comment_service: CommentService = Depends(get_comment_service),
) -> None:
    comment_service.delete_comment(post_id, comment_id, user)
