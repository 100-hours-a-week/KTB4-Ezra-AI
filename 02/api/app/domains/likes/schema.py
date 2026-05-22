from pydantic import BaseModel, ConfigDict


class LikeResponseDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    likes: int
