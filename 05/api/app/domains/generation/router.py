from fastapi import APIRouter, Depends
from starlette.concurrency import run_in_threadpool

from .schema import GenerateRequestDto, GenerateResponseDto
from .service import GenerationService, get_generation_service

router = APIRouter()


@router.post("/generate")
async def generate(
    request: GenerateRequestDto,
    generation_service: GenerationService = Depends(get_generation_service),
) -> GenerateResponseDto:
    answer = await run_in_threadpool(
        generation_service.generate,
        request.prompt,
    )
    return GenerateResponseDto(
        answer=answer,
        model=generation_service.model_name,
    )
