from fastapi import APIRouter, Depends

from .schema import GenerateRequestDto, GenerateResponseDto
from .service import GenerationService, get_generation_service

router = APIRouter()


@router.post("/generate")
async def generate(
    request: GenerateRequestDto,
    generation_service: GenerationService = Depends(get_generation_service),
) -> GenerateResponseDto:
    return await generation_service.generate(request.prompt)
