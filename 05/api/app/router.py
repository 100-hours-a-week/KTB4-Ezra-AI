from fastapi import APIRouter, Request

from app.domains.auth.router import router as auth_router
from app.domains.generation.router import router as generation_router
from app.domains.users.router import router as users_router

router = APIRouter()
router.include_router(users_router, tags=["users"])
router.include_router(auth_router, tags=["auth"])
router.include_router(generation_router, tags=["generation"])


@router.get("/health")
async def health(request: Request) -> dict[str, bool | str]:
    return {
        "status": "ok",
        "model_loaded": getattr(request.app.state, "generation_service", None)
        is not None,
    }
