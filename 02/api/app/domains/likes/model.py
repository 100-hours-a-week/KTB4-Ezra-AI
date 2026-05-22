from datetime import datetime

from pydantic import BaseModel, Field


class PostLikes(BaseModel):
    post_id: int = Field(frozen=True)
    user_id: int = Field(frozen=True)
    created_at: datetime = Field(frozen=True)


CREATE_POST_LIKE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS post_likes (
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY(post_id, user_id),
    FOREIGN KEY(post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
)
"""


class CommentLikes(BaseModel):
    comment_id: int = Field(frozen=True)
    user_id: int = Field(frozen=True)
    created_at: datetime = Field(frozen=True)


CREATE_COMMENT_LIKE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS comment_likes (
    comment_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY(comment_id, user_id),
    FOREIGN KEY(comment_id) REFERENCES comments(id) ON DELETE CASCADE,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
)
"""
