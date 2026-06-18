from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SignupDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    nickname: str = Field(min_length=2, max_length=8)
    password: str = Field(min_length=8, max_length=256)


class SigninDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    password: str = Field(min_length=8, max_length=256)


class TokenResponseDto(BaseModel):
    access_token: str
    expires_at: datetime
