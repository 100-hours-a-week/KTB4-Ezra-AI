from sqlite3 import Connection

from fastapi import Depends
from pydantic import BaseModel

from app.core.database import get_database_connection
from .model import User


class UserCreateValues(BaseModel):
    email: str
    nickname: str
    passhash: str


class UserRepository:
    def __init__(self, conn: Connection):
        self.conn = conn

    def create_user(self, user: UserCreateValues) -> User:
        cursor = self.conn.execute(
            """
            INSERT INTO users(email, nickname, passhash)
            VALUES(?, ?, ?)
            RETURNING id, email, nickname, passhash, created_at
            """,
            (user.email, user.nickname, user.passhash),
        )
        row = cursor.fetchone()
        self.conn.commit()
        return User.model_validate(dict(row))

    def get_user(
        self,
        *,
        id: int | None = None,
        email: str | None = None,
    ) -> User | None:
        if id is not None:
            cursor = self.conn.execute("SELECT * FROM users WHERE id = ?", (id,))
        elif email is not None:
            cursor = self.conn.execute("SELECT * FROM users WHERE email = ?", (email,))
        else:
            raise ValueError("No parameters")

        row = cursor.fetchone()
        if row is None:
            return None
        return User.model_validate(dict(row))


def get_user_repository(
    connection: Connection = Depends(get_database_connection),
) -> UserRepository:
    return UserRepository(connection)
