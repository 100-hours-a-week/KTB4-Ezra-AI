from datetime import datetime

from pydantic import BaseModel


class RevokedToken(BaseModel):
    jti: str
    expires_at: datetime
    revoked_at: datetime


CREATE_REVOKED_TOKEN_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti TEXT PRIMARY KEY,
    expires_at TEXT NOT NULL,
    revoked_at TEXT DEFAULT CURRENT_TIMESTAMP
)
"""
