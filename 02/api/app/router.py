from fastapi import APIRouter

from app.domains.auth.router import router as auth_router
from app.domains.comments.router import router as comments_router
from app.domains.likes.router import router as likes_router
from app.domains.posts.router import router as posts_router
from app.domains.users.router import router as users_router

router = APIRouter()
router.include_router(users_router, tags=["users"])
router.include_router(auth_router, tags=["auth"])
router.include_router(posts_router, tags=["posts"])
router.include_router(comments_router, tags=["comments"])
router.include_router(likes_router, tags=["likes"])
