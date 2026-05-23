from datetime import datetime
from pydantic import BaseModel, Field

from app.domains.users.model import User


class Post(BaseModel):
    id: int = Field(frozen=True)
    author: User
    title: str
    summary: str | None
    content: str
    comments_count: int = 0
    likes_count: int = 0
    created_at: datetime = Field(frozen=True)
    updated_at: datetime


CREATE_POST_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_id INTEGER,
    title TEXT NOT NULL,
    summary TEXT,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(author_id) REFERENCES users(id)
)
"""
