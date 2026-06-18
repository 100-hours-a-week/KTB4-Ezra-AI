from collections import deque
from dataclasses import dataclass
from math import ceil
from threading import Lock
from time import monotonic


@dataclass(frozen=True)
class RateLimitDecision:
    allowed: bool
    limit: int
    remaining: int
    retry_after_seconds: int
    reset_after_seconds: int


class RateLimiter:
    def __init__(
        self,
        limit: int,
        window_seconds: int,
    ):
        if limit < 1:
            raise ValueError("limit must be at least 1")
        if window_seconds < 1:
            raise ValueError("window_seconds must be at least 1")

        self.limit = limit
        self.window_seconds = window_seconds
        self._requests: dict[str, deque[float]] = {}
        self._lock = Lock()

    def hit(self, key: str) -> RateLimitDecision:
        now = monotonic()
        with self._lock:
            requests = self._requests.setdefault(key, deque())
            self._remove_expired(requests, now)

            if len(requests) >= self.limit:
                retry_after_seconds = self._seconds_until_reset(requests, now)
                return RateLimitDecision(
                    allowed=False,
                    limit=self.limit,
                    remaining=0,
                    retry_after_seconds=retry_after_seconds,
                    reset_after_seconds=retry_after_seconds,
                )

            requests.append(now)
            reset_after_seconds = self._seconds_until_reset(requests, now)
            return RateLimitDecision(
                allowed=True,
                limit=self.limit,
                remaining=self.limit - len(requests),
                retry_after_seconds=0,
                reset_after_seconds=reset_after_seconds,
            )

    def _remove_expired(self, requests: deque[float], now: float) -> None:
        expires_before = now - self.window_seconds
        while requests and requests[0] <= expires_before:
            requests.popleft()

    def _seconds_until_reset(self, requests: deque[float], now: float) -> int:
        if not requests:
            return self.window_seconds
        return max(1, ceil(self.window_seconds - (now - requests[0])))
