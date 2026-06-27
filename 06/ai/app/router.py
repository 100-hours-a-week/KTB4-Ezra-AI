from fastapi import APIRouter

from app.domains.search.router import router as search_router

router = APIRouter()
router.include_router(search_router, tags=["search"])
