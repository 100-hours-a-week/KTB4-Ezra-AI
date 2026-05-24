from datetime import datetime
from pydantic import BaseModel, ConfigDict, model_validator

from app.domains.users.schema import UserResponseDto


class PostResponseDto(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: int
    author: UserResponseDto
    title: str
    summary: str | None
    content: str
    comments_count: int
    likes_count: int
    created_at: datetime
    updated_at: datetime


class PostCreateDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str
    summary: str | None = None
    content: str


class PostUpdateDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = None
    summary: str | None = None
    content: str | None = None

    @model_validator(mode="after")
    def required_at_least_one_field(self):
        if not self.model_dump(exclude_unset=True, exclude_none=True):
            raise ValueError("At least one field must be provided")
        return self


class PostSummarizeDto(BaseModel):
    title: str
    content: str

    @model_validator(mode="after")
    def required_content_length(self):
        if len(self.content) < 24:
            raise ValueError("At least 24 content characters")
        return self
