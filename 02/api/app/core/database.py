import os
import sqlite3
from sqlite3 import connect

PATH = os.environ.get("DATABASE_PATH", "./data/app.db")


def get_database_connection():
    connection = connect(PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
    finally:
        connection.close()


def create_tables():
    from app.domains.auth.model import CREATE_REVOKED_TOKEN_TABLE_SQL
    from app.domains.comments.model import CREATE_COMMENT_TABLE_SQL
    from app.domains.likes.model import (
        CREATE_COMMENT_LIKE_TABLE_SQL,
        CREATE_POST_LIKE_TABLE_SQL,
    )
    from app.domains.posts.model import CREATE_POST_TABLE_SQL
    from app.domains.users.model import CREATE_USER_TABLE_SQL

    connection = connect(PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    try:
        sqls = [
            CREATE_USER_TABLE_SQL,
            CREATE_POST_TABLE_SQL,
            CREATE_COMMENT_TABLE_SQL,
            CREATE_POST_LIKE_TABLE_SQL,
            CREATE_COMMENT_LIKE_TABLE_SQL,
            CREATE_REVOKED_TOKEN_TABLE_SQL,
        ]
        for sql in sqls:
            connection.execute(sql)
        connection.commit()
    finally:
        connection.close()
