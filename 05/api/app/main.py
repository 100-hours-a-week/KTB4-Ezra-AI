from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core import database
from app.domains.generation.service import GenerationService
from app.router import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.create_tables()
    app.state.generation_service = GenerationService.load_default()
    yield
    app.state.generation_service = None


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://chat.seheon.kr",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)
