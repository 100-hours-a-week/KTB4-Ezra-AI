from pydantic import BaseModel, ConfigDict
from sqlite3 import Connection
from fastapi import Depends

from app.core.database import get_database_connection
from app.domains.posts.model import Post
from app.domains.users.model import User


class PostCreateValues(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    author: User
    title: str
    summary: str | None = None
    content: str


class PostUpdateValues(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    title: str | None = None
    summary: str | None = None
    content: str | None = None


class PostRepository:
    def __init__(self, conn: Connection):
        self.conn = conn

    def create_post(self, post: PostCreateValues) -> Post:
        cursor = self.conn.execute(
            "INSERT INTO posts(author_id, title, summary, content) VALUES(?, ?, ?, ?) RETURNING *",
            (post.author.id, post.title, post.summary, post.content),
        )
        row = cursor.fetchone()
        self.conn.commit()
        return Post.model_validate(dict(row))

    def get_posts(self) -> list[Post]:
        cursor = self.conn.execute("SELECT * FROM posts")
        rows = cursor.fetchall()
        return [Post.model_validate(dict(row)) for row in rows]

    def get_post(self, post_id: int) -> Post | None:
        cursor = self.conn.execute("SELECT * FROM posts WHERE id = ?", (post_id,))
        row = cursor.fetchone()
        if row is None:
            return None
        return Post.model_validate(dict(row))

    def update_post(
        self,
        post_id: int,
        post: PostUpdateValues,
    ) -> Post | None:
        updates: list[tuple[str, str]] = []
        if post.title is not None:
            updates.append(("title", post.title))
        if post.summary is not None:
            updates.append(("summary", post.summary))
        if post.content is not None:
            updates.append(("content", post.content))

        if not updates:
            raise ValueError("No fields to update")

        fields = ", ".join(f"{column} = ?" for column, _ in updates)
        values = tuple(value for _, value in updates)
        cursor = self.conn.execute(
            f"UPDATE posts SET {fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *",
            (*values, post_id),
        )
        row = cursor.fetchone()
        self.conn.commit()
        if row is None:
            return None
        return Post.model_validate(dict(row))

    def delete_post(self, post_id: int) -> bool:
        cur = self.conn.execute("DELETE FROM posts WHERE id = ?", (post_id,))
        self.conn.commit()
        return cur.rowcount > 0


def get_post_repository(connection: Connection = Depends(get_database_connection)):
    return PostRepository(connection)
