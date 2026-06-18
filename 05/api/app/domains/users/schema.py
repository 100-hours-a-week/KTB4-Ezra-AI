from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class UserResponseDto(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    nickname: str
    created_at: datetime
