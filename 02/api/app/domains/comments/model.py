from pydantic import BaseModel


class Comment(BaseModel):
    id: int
    author_id: int
    title: str
    summary: str
    content: str
    created_at: str
    updated_at: str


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
