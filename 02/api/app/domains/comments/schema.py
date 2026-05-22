from datetime import datetime

from pydantic import BaseModel, ConfigDict, model_validator


class CommentResponseDto(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    id: int
    author_id: int
    post_id: int
    content: str
    created_at: datetime
    updated_at: datetime


class CommentCreateDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    content: str


class CommentUpdateDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    content: str | None = None

    @model_validator(mode="after")
    def required_at_least_one_field(self):
        if not self.model_dump(exclude_unset=True, exclude_none=True):
            raise ValueError("At least one field must be provided")
        return self
