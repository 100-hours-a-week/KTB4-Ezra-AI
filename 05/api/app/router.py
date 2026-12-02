from fastapi import APIRouter, Request

from app.domains.generation.router import router as generation_router

router = APIRouter()
router.include_router(generation_router, tags=["generation"])


@router.get("/health")
async def health(request: Request) -> dict[str, bool | str]:
    return {
        "status": "ok",
        "model_loaded": getattr(request.app.state, "generation_service", None)
        is not None,
    }
