from pydantic import BaseModel, ConfigDict, Field, field_validator


class GenerateRequestDto(BaseModel):
    model_config = ConfigDict(extra="forbid")

    prompt: str = Field(min_length=1, max_length=2000)

    @field_validator("prompt")
    @classmethod
    def prompt_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("prompt must not be blank")
        return value


class GenerateResponseDto(BaseModel):
    answer: str
    model: str


class Message(BaseModel):
    role: str
    content: str
    thinking: str | None = None


class AIResponseDto(BaseModel):
    model: str
    message: Message
    total_duration: int
    load_duration: int
    prompt_eval_count: int
    prompt_eval_duration: int
    eval_count: int
    eval_duration: int
