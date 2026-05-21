from fastapi import APIRouter

from app.domains.auth.router import router as auth_router
from app.domains.users.router import router as users_router

router = APIRouter()
router.include_router(users_router, tags=["users"])
router.include_router(auth_router, tags=["auth"])
