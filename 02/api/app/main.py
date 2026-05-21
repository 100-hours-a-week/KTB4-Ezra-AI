from fastapi import FastAPI
from app.router import router
from app.core import database

app = FastAPI()
app.include_router(router)


@app.on_event("startup")
def on_startup():
    database.create_tables()
