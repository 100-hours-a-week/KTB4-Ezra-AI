from sqlite3 import Connection

from fastapi import Depends

from app.core.database import get_database_connection


class LikeRepository:
    def __init__(self, conn: Connection):
        self.conn = conn

    def like_post(self, post_id: int, user_id: int) -> int:
        self.conn.execute(
            """
            INSERT INTO post_likes(post_id, user_id) VALUES(?, ?)
            ON CONFLICT(post_id, user_id) DO NOTHING
            """,
            (post_id, user_id),
        )
        likes = self.count_post_likes(post_id)
        self.conn.commit()
        return likes

    def unlike_post(self, post_id: int, user_id: int) -> int:
        self.conn.execute(
            "DELETE FROM post_likes WHERE post_id = ? AND user_id = ?",
            (post_id, user_id),
        )
        likes = self.count_post_likes(post_id)
        self.conn.commit()
        return likes

    def count_post_likes(self, post_id: int) -> int:
        cursor = self.conn.execute(
            "SELECT COUNT(*) AS likes FROM post_likes WHERE post_id = ?",
            (post_id,),
        )
        row = cursor.fetchone()
        return int(row["likes"])

    def like_comment(self, comment_id: int, user_id: int) -> int:
        self.conn.execute(
            """
            INSERT INTO comment_likes(comment_id, user_id) VALUES(?, ?)
            ON CONFLICT(comment_id, user_id) DO NOTHING
            """,
            (comment_id, user_id),
        )
        likes = self.count_comment_likes(comment_id)
        self.conn.commit()
        return likes

    def unlike_comment(self, comment_id: int, user_id: int) -> int:
        self.conn.execute(
            "DELETE FROM comment_likes WHERE comment_id = ? AND user_id = ?",
            (comment_id, user_id),
        )
        likes = self.count_comment_likes(comment_id)
        self.conn.commit()
        return likes

    def count_comment_likes(self, comment_id: int) -> int:
        cursor = self.conn.execute(
            "SELECT COUNT(*) AS likes FROM comment_likes WHERE comment_id = ?",
            (comment_id,),
        )
        row = cursor.fetchone()
        return int(row["likes"])


def get_like_repository(connection: Connection = Depends(get_database_connection)):
    return LikeRepository(connection)
