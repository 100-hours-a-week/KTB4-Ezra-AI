from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core import database
from app.router import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.create_indices()
    yield


app = FastAPI(lifespan=lifespan)
app.include_router(router)
