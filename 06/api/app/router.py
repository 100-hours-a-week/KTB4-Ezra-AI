from fastapi import APIRouter

from app.domains.generation.router import router as generation_router

router = APIRouter()
router.include_router(generation_router, tags=["generation"])


@router.get("/health")
async def health() -> dict[str, str]:
    return {
        "status": "ok",
    }
