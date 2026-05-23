from pydantic import BaseModel, ConfigDict
from sqlite3 import Connection, Row
from fastapi import Depends

from app.core.database import get_database_connection
from app.domains.posts.model import Post
from app.domains.users.model import User

_SELECT_POST_WITH_AUTHOR = """
SELECT
    posts.id            AS id,
    posts.title         AS title,
    posts.summary       AS summary,
    posts.content       AS content,
    posts.created_at    AS created_at,
    posts.updated_at    AS updated_at,

    author.id           AS author_id,
    author.email        AS author_email,
    author.nickname     AS author_nickname,
    author.passhash     AS author_passhash,
    author.created_at   AS author_created_at,

    COALESCE(comments_count.count, 0)   AS comments_count,
    COALESCE(likes_count.count, 0)      AS likes_count
FROM posts
INNER JOIN users AS author ON posts.author_id = author.id
LEFT JOIN (
    SELECT post_id, COUNT(*) AS count FROM comments GROUP BY post_id
) AS comments_count ON comments_count.post_id = posts.id
LEFT JOIN (
    SELECT post_id, COUNT(*) AS count FROM post_likes GROUP BY post_id
) AS likes_count ON likes_count.post_id = posts.id
"""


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

    def _row_to_post(self, row: Row) -> Post:
        return Post(
            id=row["id"],
            title=row["title"],
            summary=row["summary"],
            content=row["content"],
            comments_count=row["comments_count"],
            likes_count=row["likes_count"],
            created_at=row["created_at"],
            updated_at=row["updated_at"],
            author=User(
                id=row["author_id"],
                email=row["author_email"],
                nickname=row["author_nickname"],
                passhash=row["author_passhash"],
                created_at=row["author_created_at"],
            ),
        )

    def create_post(self, post: PostCreateValues) -> Post:
        cursor = self.conn.execute(
            "INSERT INTO posts(author_id, title, summary, content) VALUES(?, ?, ?, ?)",
            (post.author.id, post.title, post.summary, post.content),
        )
        self.conn.commit()
        assert cursor.lastrowid is not None
        created = self.get_post(cursor.lastrowid)
        assert created is not None
        return created

    def get_posts(self) -> list[Post]:
        cursor = self.conn.execute(_SELECT_POST_WITH_AUTHOR)
        return [self._row_to_post(row) for row in cursor.fetchall()]

    def get_post(self, post_id: int) -> Post | None:
        cursor = self.conn.execute(
            _SELECT_POST_WITH_AUTHOR + " WHERE posts.id = ?",
            (post_id,),
        )
        row = cursor.fetchone()
        if row is None:
            return None
        return self._row_to_post(row)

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
        self.conn.execute(
            f"UPDATE posts SET {fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *",
            (*values, post_id),
        )
        self.conn.commit()
        return self.get_post(post_id)

    def delete_post(self, post_id: int) -> bool:
        cur = self.conn.execute("DELETE FROM posts WHERE id = ?", (post_id,))
        self.conn.commit()
        return cur.rowcount > 0


def get_post_repository(connection: Connection = Depends(get_database_connection)):
    return PostRepository(connection)
