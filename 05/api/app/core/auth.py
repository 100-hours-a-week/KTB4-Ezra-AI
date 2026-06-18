from dataclasses import dataclass
from datetime import datetime, timezone

import jwt as pyjwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.jwt import decode_token
from app.domains.auth.repository import (
    RevokedTokenRepository,
    get_revoked_token_repository,
)
from app.domains.users.model import User
from app.domains.users.repository import UserRepository, get_user_repository

bearer_scheme = HTTPBearer(auto_error=True)


@dataclass(frozen=True)
class AuthContext:
    user: User
    jti: str
    exp: datetime


def get_auth_context(
    cred: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    user_repository: UserRepository = Depends(get_user_repository),
    token_repository: RevokedTokenRepository = Depends(get_revoked_token_repository),
) -> AuthContext:
    try:
        payload = decode_token(cred.credentials)
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired") from None
    except pyjwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token") from None

    jti = payload.get("jti")
    sub = payload.get("sub")
    exp_ts = payload.get("exp")
    if not jti or not sub or exp_ts is None:
        raise HTTPException(401, "Malformed token")

    try:
        user_id = int(sub)
    except ValueError:
        raise HTTPException(401, "Malformed token") from None

    if token_repository.is_revoked(jti):
        raise HTTPException(401, "Token revoked")

    user = user_repository.get_user(id=user_id)
    if user is None:
        raise HTTPException(401, "User not found")

    exp = datetime.fromtimestamp(exp_ts, tz=timezone.utc)
    return AuthContext(user=user, jti=jti, exp=exp)


def get_current_user(ctx: AuthContext = Depends(get_auth_context)) -> User:
    return ctx.user
