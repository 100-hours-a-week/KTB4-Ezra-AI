from fastapi import APIRouter, Depends, status

from app.core.auth import AuthContext, get_auth_context, get_current_user
from app.domains.auth.schema import SignupDto
from app.domains.auth.service import AuthService, get_auth_service
from .model import User
from .schema import UpdateUserRequestDto, UserResponseDto
from .service import UserService, get_user_service

router = APIRouter()


@router.post("/users")
async def signup(
    request: SignupDto,
    auth_service: AuthService = Depends(get_auth_service),
) -> UserResponseDto:
    return auth_service.signup(request)


@router.get("/users/me")
async def get_me(user: User = Depends(get_current_user)) -> UserResponseDto:
    return UserResponseDto.model_validate(user)


@router.patch("/users/me")
async def update_me(
    request: UpdateUserRequestDto,
    user: User = Depends(get_current_user),
    user_service: UserService = Depends(get_user_service),
) -> UserResponseDto:
    return user_service.update(user.id, request)


@router.delete("/users/me", status_code=status.HTTP_204_NO_CONTENT)
async def remove_me(
    ctx: AuthContext = Depends(get_auth_context),
    user_service: UserService = Depends(get_user_service),
    auth_service: AuthService = Depends(get_auth_service),
) -> None:
    user_service.delete(ctx.user.id)
    auth_service.logout(ctx.jti, ctx.exp)
