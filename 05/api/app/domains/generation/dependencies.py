import os

from fastapi import Depends, HTTPException, Response, status

from app.core.auth import get_current_user
from app.core.rate_limit import RateLimiter
from app.domains.users.model import User

_generation_rate_limit_requests = os.environ.get("GENERATION_RATE_LIMIT_REQUESTS")
assert (
    _generation_rate_limit_requests is not None
), "GENERATION_RATE_LIMIT_REQUESTS environment variable is required"
GENERATION_RATE_LIMIT_REQUESTS = int(_generation_rate_limit_requests)

_generation_rate_limit_window_seconds = os.environ.get(
    "GENERATION_RATE_LIMIT_WINDOW_SECONDS"
)
assert (
    _generation_rate_limit_window_seconds is not None
), "GENERATION_RATE_LIMIT_WINDOW_SECONDS environment variable is required"
GENERATION_RATE_LIMIT_WINDOW_SECONDS = int(_generation_rate_limit_window_seconds)
generation_rate_limiter = RateLimiter(
    limit=GENERATION_RATE_LIMIT_REQUESTS,
    window_seconds=GENERATION_RATE_LIMIT_WINDOW_SECONDS,
)


def enforce_generation_rate_limit(
    response: Response,
    user: User = Depends(get_current_user),
) -> User:
    decision = generation_rate_limiter.hit(str(user.id))
    response.headers["X-RateLimit-Limit"] = str(decision.limit)
    response.headers["X-RateLimit-Remaining"] = str(decision.remaining)
    response.headers["X-RateLimit-Reset"] = str(decision.reset_after_seconds)
    if not decision.allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded",
            headers={
                "Retry-After": str(decision.retry_after_seconds),
                "X-RateLimit-Limit": str(decision.limit),
                "X-RateLimit-Remaining": str(decision.remaining),
                "X-RateLimit-Reset": str(decision.reset_after_seconds),
            },
        )
    return user
