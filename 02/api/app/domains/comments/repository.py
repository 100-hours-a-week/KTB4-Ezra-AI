from pydantic import BaseModel, ConfigDict
from sqlite3 import Connection
from fastapi import Depends

from app.core.database import get_database_connection
from app.domains.comments.model import Comment
from app.domains.users.model import User


class CommentCreateValues(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    author: User
    post_id: int
    content: str


class CommentUpdateValues(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    content: str | None = None


class CommentRepository:
    def __init__(self, conn: Connection):
        self.conn = conn

    def create_comment(self, comment: CommentCreateValues) -> Comment:
        cursor = self.conn.execute(
            "INSERT INTO comments(author_id, post_id, content) VALUES(?, ?, ?) RETURNING *",
            (comment.author.id, comment.post_id, comment.content),
        )
        row = cursor.fetchone()
        self.conn.commit()
        return Comment.model_validate(dict(row))

    def get_comments(self, post_id: int) -> list[Comment]:
        cursor = self.conn.execute(
            "SELECT * FROM comments WHERE post_id = ?",
            (post_id,),
        )
        rows = cursor.fetchall()
        return [Comment.model_validate(dict(row)) for row in rows]

    def get_comment(self, post_id: int, comment_id: int) -> Comment | None:
        cursor = self.conn.execute(
            "SELECT * FROM comments WHERE post_id = ? AND id = ?",
            (post_id, comment_id),
        )
        row = cursor.fetchone()
        if row is None:
            return None
        return Comment.model_validate(dict(row))

    def update_comment(
        self,
        post_id: int,
        comment_id: int,
        comment: CommentUpdateValues,
    ) -> Comment | None:
        updates: list[tuple[str, str]] = []
        if comment.content is not None:
            updates.append(("content", comment.content))

        if not updates:
            raise ValueError("No fields to update")

        fields = ", ".join(f"{column} = ?" for column, _ in updates)
        values = tuple(value for _, value in updates)
        cursor = self.conn.execute(
            f"UPDATE comments SET {fields}, updated_at = CURRENT_TIMESTAMP WHERE post_id = ? AND id = ? RETURNING *",
            (*values, post_id, comment_id),
        )
        row = cursor.fetchone()
        self.conn.commit()
        if row is None:
            return None
        return Comment.model_validate(dict(row))

    def delete_comment(self, post_id: int, comment_id: int) -> bool:
        cur = self.conn.execute(
            "DELETE FROM comments WHERE post_id = ? AND id = ?",
            (post_id, comment_id),
        )
        self.conn.commit()
        return cur.rowcount > 0


def get_comment_repository(connection: Connection = Depends(get_database_connection)):
    return CommentRepository(connection)
