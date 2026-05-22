from datetime import datetime

from pydantic import BaseModel, Field


class Comment(BaseModel):
    id: int = Field(frozen=True)
    author_id: int = Field(frozen=True)
    post_id: int = Field(frozen=True)
    content: str
    created_at: datetime = Field(frozen=True)
    updated_at: datetime


CREATE_COMMENT_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_id INTEGER,
    post_id INTEGER,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(author_id) REFERENCES users(id),
    FOREIGN KEY(post_id) REFERENCES posts(id)
)
"""
