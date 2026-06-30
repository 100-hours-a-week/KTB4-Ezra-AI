from contextlib import asynccontextmanager

from fastapi import FastAPI

# from app.core import database
# from app.router import router
from app.core import langchain


@asynccontextmanager
async def lifespan(app: FastAPI):
    langchain.index_documents()
    yield


app = FastAPI(lifespan=lifespan)
# app.include_router(router)
