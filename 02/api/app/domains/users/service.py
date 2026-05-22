from fastapi import Depends, HTTPException

from app.domains.users.repository import (
    UserRepository,
    UserUpdateValues,
    get_user_repository,
)
from app.domains.users.schema import UpdateUserRequestDto, UserResponseDto


class UserService:
    def __init__(self, user_repository: UserRepository):
        self.user_repository = user_repository

    def get(self, user_id: int) -> UserResponseDto:
        user = self.user_repository.get_user(id=user_id)
        if user is None:
            raise HTTPException(404)
        return UserResponseDto.model_validate(user)

    def update(self, user_id: int, dto: UpdateUserRequestDto) -> UserResponseDto:
        fields = UserUpdateValues.model_validate(dto)
        try:
            updated = self.user_repository.update_user(user_id, fields)
        except Exception:
            raise HTTPException(409)
        if updated is None:
            raise HTTPException(404)
        return UserResponseDto.model_validate(updated)

    def delete(self, user_id: int) -> None:
        if not self.user_repository.delete_user(user_id):
            raise HTTPException(404)


def get_user_service(
    user_repository: UserRepository = Depends(get_user_repository),
) -> UserService:
    return UserService(user_repository)
