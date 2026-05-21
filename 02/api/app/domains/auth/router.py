from fastapi import APIRouter, Depends, status

from app.core.auth import AuthContext, get_auth_context
from .schema import SigninDto, TokenResponseDto
from .service import AuthService, get_auth_service

router = APIRouter()


@router.post("/auth/login")
async def login(
    request: SigninDto,
    auth_service: AuthService = Depends(get_auth_service),
) -> TokenResponseDto:
    return auth_service.signin(request)


@router.post("/auth/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    ctx: AuthContext = Depends(get_auth_context),
    auth_service: AuthService = Depends(get_auth_service),
) -> None:
    auth_service.logout(ctx.jti, ctx.exp)
