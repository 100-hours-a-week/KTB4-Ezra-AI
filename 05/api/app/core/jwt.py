import os
from typing import TypedDict, cast
from datetime import datetime, timedelta, timezone
from uuid import uuid4

import jwt

JWT_SECRET = os.environ.get("JWT_SECRET", "secret")
JWT_ALGORITHM = os.environ.get("JWT_ALGORITHM", "HS256")
JWT_EXPIRES_MINUTES = int(os.environ.get("JWT_EXPIRES_MINUTES", "60"))


class Payload(TypedDict):
    sub: str
    jti: str
    iat: datetime
    exp: datetime


def encode_token(user_id: int) -> tuple[str, str, datetime]:
    now = datetime.now(timezone.utc)
    exp = now + timedelta(minutes=JWT_EXPIRES_MINUTES)
    jti = str(uuid4())
    token = jwt.encode(
        {
            "sub": str(user_id),
            "jti": jti,
            "iat": now,
            "exp": exp,
        },
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )
    return token, jti, exp


def decode_token(token: str) -> Payload:
    payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    return cast(Payload, payload)
