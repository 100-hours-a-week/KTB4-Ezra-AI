from pydantic import BaseModel
from sqlite3 import Connection
from fastapi import Depends

from app.core.database import get_database_connection
from .model import User


class UserCreateValues(BaseModel):
    email: str
    nickname: str
    passhash: str


class UserUpdateValues(BaseModel):
    email: str | None = None
    nickname: str | None = None


class UserRepository:
    def __init__(self, conn: Connection):
        self.conn = conn

    def create_user(self, user: UserCreateValues) -> User:
        cursor = self.conn.execute(
            "INSERT INTO users(email, nickname, passhash) VALUES(?, ?, ?) RETURNING id, email, nickname, passhash, created_at",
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

    def delete_user(self, user_id: int) -> bool:
        cur = self.conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
        self.conn.commit()
        return cur.rowcount > 0

    def update_user(
        self,
        user_id: int,
        user: UserUpdateValues,
    ) -> User | None:
        updates: list[tuple[str, str]] = []
        if user.email is not None:
            updates.append(("email", user.email))
        if user.nickname is not None:
            updates.append(("nickname", user.nickname))

        if not updates:
            raise ValueError("No fields to update")

        fields = ", ".join(f"{column} = ?" for column, _ in updates)
        values = tuple(value for _, value in updates)
        cursor = self.conn.execute(
            f"UPDATE users SET {fields} WHERE id = ? RETURNING id, email, nickname, passhash, created_at",
            (*values, user_id),
        )
        row = cursor.fetchone()
        self.conn.commit()
        if row is None:
            return None
        return User.model_validate(dict(row))


def get_user_repository(connection: Connection = Depends(get_database_connection)):
    return UserRepository(connection)
