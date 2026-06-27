import os

import httpx

from .schema import GenerateResponseDto, AIResponseDto

AI_BASE_URL = os.environ.get("AI_BASE_URL", "")

assert AI_BASE_URL


class GenerationService:
    async def generate(self, prompt: str) -> GenerateResponseDto:
        async with httpx.AsyncClient(
            base_url=AI_BASE_URL,
            timeout=60,
        ) as client:
            response = await client.get("/answer", params={"query": prompt})
            response.raise_for_status()
            payload = AIResponseDto.model_validate(response.json())
            answer = payload.message.content
            model = payload.model
            return GenerateResponseDto(answer=answer, model=model)


def get_generation_service() -> GenerationService:
    return GenerationService()
