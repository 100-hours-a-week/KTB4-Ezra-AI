from pydantic import BaseModel, Field


class Post(BaseModel):
    id: int = Field(frozen=True)
    author_id: int = Field(frozen=True)
    title: str
    summary: str
    content: str
    created_at: str = Field(frozen=True)
    updated_at: str


CREATE_POST_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_id INTEGER,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(author_id) REFERENCES users(id)
)
"""
