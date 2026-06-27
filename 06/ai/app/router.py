from fastapi import APIRouter

from app.domains.answer.router import router as answer_router
from app.domains.search.router import router as search_router

router = APIRouter()
router.include_router(answer_router, tags=["answer"])
router.include_router(search_router, tags=["search"])
