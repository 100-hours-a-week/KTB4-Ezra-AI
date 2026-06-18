import os
import sqlite3
from collections.abc import Generator
from pathlib import Path
from sqlite3 import Connection, connect

PATH = os.environ.get("DATABASE_PATH", "./data/app.db")


def _ensure_database_parent() -> None:
    if PATH == ":memory:":
        return
    Path(PATH).expanduser().parent.mkdir(parents=True, exist_ok=True)


def get_database_connection() -> Generator[Connection]:
    _ensure_database_parent()
    connection = connect(PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
    finally:
        connection.close()


def create_tables() -> None:
    from app.domains.auth.model import CREATE_REVOKED_TOKEN_TABLE_SQL
    from app.domains.users.model import CREATE_USER_TABLE_SQL

    _ensure_database_parent()
    connection = connect(PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    try:
        for sql in [CREATE_USER_TABLE_SQL, CREATE_REVOKED_TOKEN_TABLE_SQL]:
            connection.execute(sql)
        connection.commit()
    finally:
        connection.close()
