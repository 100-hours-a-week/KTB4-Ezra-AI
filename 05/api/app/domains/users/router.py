from fastapi import APIRouter, Depends

from app.core.auth import get_current_user
from app.domains.auth.schema import SignupDto
from app.domains.auth.service import AuthService, get_auth_service
from .model import User
from .schema import UserResponseDto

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
