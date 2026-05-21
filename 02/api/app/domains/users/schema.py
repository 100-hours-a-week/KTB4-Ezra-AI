from datetime import datetime

from pydantic import BaseModel, EmailStr, ConfigDict, Field, model_validator


class UpdateUserRequestDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr | None = None
    nickname: str | None = Field(default=None, min_length=1, max_length=8)

    @model_validator(mode="after")
    def required_at_least_one_field(self):
        if not self.model_dump(exclude_unset=True, exclude_none=True):
            raise ValueError("At least one field must be provided")
        return self


class UserResponseDto(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    nickname: str
    created_at: datetime
