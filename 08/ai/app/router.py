from fastapi import APIRouter

from app.domains.answer.router import router as answer_router

router = APIRouter()
router.include_router(answer_router, tags=["answer"])
