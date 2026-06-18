import sqlite3
from datetime import datetime

from fastapi import Depends, HTTPException

from app.core.jwt import encode_token
from app.core.security import hash_password, verify_password
from app.domains.users.repository import (
    UserCreateValues,
    UserRepository,
    get_user_repository,
)
from app.domains.users.schema import UserResponseDto
from .repository import RevokedTokenRepository, get_revoked_token_repository
from .schema import SigninDto, SignupDto, TokenResponseDto


class AuthService:
    def __init__(
        self,
        user_repository: UserRepository,
        token_repository: RevokedTokenRepository,
    ):
        self.user_repository = user_repository
        self.token_repository = token_repository

    def signup(self, values: SignupDto) -> UserResponseDto:
        try:
            user = self.user_repository.create_user(
                UserCreateValues(
                    email=str(values.email),
                    nickname=values.nickname,
                    passhash=hash_password(values.password),
                )
            )
            return UserResponseDto.model_validate(user)
        except sqlite3.IntegrityError:
            raise HTTPException(409, "User already exists") from None

    def signin(self, values: SigninDto) -> TokenResponseDto:
        user = self.user_repository.get_user(email=str(values.email))
        if user is None or user.passhash is None:
            raise HTTPException(401, "Invalid credentials")
        if not verify_password(values.password, user.passhash):
            raise HTTPException(401, "Invalid credentials")

        token, _, exp = encode_token(user.id)
        return TokenResponseDto(access_token=token, expires_at=exp)

    def logout(self, jti: str, exp: datetime) -> None:
        self.token_repository.add(jti, exp)


def get_auth_service(
    user_repository: UserRepository = Depends(get_user_repository),
    token_repository: RevokedTokenRepository = Depends(get_revoked_token_repository),
) -> AuthService:
    return AuthService(user_repository, token_repository)
