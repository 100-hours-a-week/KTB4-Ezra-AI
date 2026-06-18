from datetime import datetime
from sqlite3 import Connection

from fastapi import Depends

from app.core.database import get_database_connection


class RevokedTokenRepository:
    def __init__(self, conn: Connection):
        self.conn = conn

    def add(self, jti: str, expires_at: datetime) -> None:
        self.conn.execute(
            """
            INSERT INTO revoked_tokens(jti, expires_at)
            VALUES(?, ?)
            ON CONFLICT(jti) DO NOTHING
            """,
            (jti, expires_at.isoformat()),
        )
        self.conn.commit()

    def is_revoked(self, jti: str) -> bool:
        cur = self.conn.execute(
            "SELECT 1 FROM revoked_tokens WHERE jti = ?",
            (jti,),
        )
        return cur.fetchone() is not None


def get_revoked_token_repository(
    connection: Connection = Depends(get_database_connection),
) -> RevokedTokenRepository:
    return RevokedTokenRepository(connection)
