from fastapi import APIRouter

from app.domains.retrieval.router import router as retrieval_router

router = APIRouter()
router.include_router(retrieval_router, tags=["retrieval"])
