from __future__ import annotations

import json
import re
from dataclasses import dataclass
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from typing import Any

from pydantic import ValidationError

from access_episodes.models import LogRecord

LOG_ID_VERSION = "log:v1"
PARSE_ISSUE_REASONS = ("json_decode", "missing_field", "schema", "datetime")
_FIELD_SEPARATOR = "\x1f"
_FRACTIONAL_RFC3339_RE = re.compile(
    r"^(?P<prefix>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})"
    r"\.(?P<fraction>\d+)"
    r"(?P<suffix>Z|[+-]\d{2}:\d{2})$"
)


class ParseLineError(ValueError):
    """Raised when one JSONL line cannot be converted into a LogRecord."""

    def __init__(self, message: str, *, reason: str) -> None:
        super().__init__(message)
        self.reason = reason


@dataclass(frozen=True)
class ParseFileResult:
    records: list[LogRecord]
    parse_error_count: int
    parse_issue_counts: dict[str, int]


@dataclass(frozen=True)
class _ParseLineResult:
    record: LogRecord
    issue_reasons: frozenset[str]


def _text_part(value: str) -> str:
    return f"s:{len(value)}:{value}"


def _int_part(value: int) -> str:
    return f"i:{value}"


def _line_payload(line: str) -> str:
    return line.rstrip("\r\n")


def _raw_sha256(line: str) -> str:
    return sha256(_line_payload(line).encode("utf-8")).hexdigest()


def _log_id(source: str, line_number: int, raw_sha256: str) -> str:
    payload = _FIELD_SEPARATOR.join(
        [
            LOG_ID_VERSION,
            _text_part(source),
            _int_part(line_number),
            _text_part(raw_sha256),
        ]
    )
    return sha256(payload.encode("utf-8")).hexdigest()


def _coerce_string(
    data: dict[str, Any], field_name: str, issue_reasons: set[str]
) -> str:
    if field_name not in data:
        issue_reasons.add("missing_field")
        return ""

    value = data[field_name]
    if value is None:
        issue_reasons.add("schema")
        return ""
    if isinstance(value, str):
        return value

    issue_reasons.add("schema")
    return str(value)


def _optional_string(
    data: dict[str, Any], field_name: str, issue_reasons: set[str]
) -> str:
    value = data.get(field_name, "")
    if value is None:
        issue_reasons.add("schema")
        return ""
    if not isinstance(value, str):
        issue_reasons.add("schema")
        return str(value)
    return value


def _coerce_http_status(
    data: dict[str, Any], field_name: str, issue_reasons: set[str]
) -> int:
    if field_name not in data:
        issue_reasons.add("missing_field")
        return 0

    value = data[field_name]
    if isinstance(value, int) and not isinstance(value, bool):
        if 0 <= value <= 599:
            return value
        issue_reasons.add("schema")
        return 0

    if isinstance(value, str):
        try:
            parsed = int(value)
        except ValueError:
            issue_reasons.add("schema")
            return 0
        issue_reasons.add("schema")
        if 0 <= parsed <= 599:
            return parsed
        return 0

    issue_reasons.add("schema")
    return 0


def _parse_traefik_datetime(value: Any, field_name: str) -> datetime:
    if not isinstance(value, str) or not value:
        raise ParseLineError(
            f"{field_name} must be a non-empty datetime string",
            reason="datetime",
        )

    text = value
    match = _FRACTIONAL_RFC3339_RE.match(text)
    if match is not None:
        fraction = match.group("fraction")[:6].ljust(6, "0")
        text = f"{match.group('prefix')}.{fraction}{match.group('suffix')}"
    if text.endswith("Z"):
        text = f"{text[:-1]}+00:00"

    try:
        parsed = datetime.fromisoformat(text)
    except ValueError as exc:
        raise ParseLineError(
            f"{field_name} is not a valid RFC3339 datetime",
            reason="datetime",
        ) from exc
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise ParseLineError(
            f"{field_name} must include a timezone",
            reason="datetime",
        )
    return parsed


def _observed_at(data: dict[str, Any], issue_reasons: set[str]) -> datetime:
    for field_name in ("StartUTC", "StartLocal", "time"):
        if field_name in data:
            try:
                return _parse_traefik_datetime(data[field_name], field_name)
            except ParseLineError as exc:
                issue_reasons.add(exc.reason)
    raise ParseLineError(
        "missing observed timestamp: StartUTC, StartLocal, or time",
        reason="datetime",
    )


def _parse_line_result(line: str, *, source: str, line_number: int) -> _ParseLineResult:
    raw_sha256 = _raw_sha256(line)
    try:
        data = json.loads(_line_payload(line))
    except json.JSONDecodeError as exc:
        raise ParseLineError("line is not valid JSON", reason="json_decode") from exc
    if not isinstance(data, dict):
        raise ParseLineError(
            "Traefik JSONL line must decode to an object",
            reason="schema",
        )

    issue_reasons: set[str] = set()

    try:
        record = LogRecord(
            log_id=_log_id(source, line_number, raw_sha256),
            source=source,
            line_number=line_number,
            raw_sha256=raw_sha256,
            observed_at=_observed_at(data, issue_reasons),
            client_host=_coerce_string(data, "ClientHost", issue_reasons),
            request_host=_coerce_string(data, "RequestHost", issue_reasons),
            request_method=_coerce_string(data, "RequestMethod", issue_reasons),
            request_path=_coerce_string(data, "RequestPath", issue_reasons),
            downstream_status=_coerce_http_status(
                data, "DownstreamStatus", issue_reasons
            ),
            user_agent=_optional_string(data, "request_User-Agent", issue_reasons),
            fields=data,
        )
    except ValidationError as exc:
        raise ParseLineError(
            "line does not match the LogRecord schema",
            reason="schema",
        ) from exc
    return _ParseLineResult(record=record, issue_reasons=frozenset(issue_reasons))


def parse_line(line: str, *, source: str, line_number: int) -> LogRecord:
    return _parse_line_result(line, source=source, line_number=line_number).record


def parse_file(path: str | Path) -> ParseFileResult:
    source_path = Path(path)
    records: list[LogRecord] = []
    parse_error_count = 0
    parse_issue_counts = dict.fromkeys(PARSE_ISSUE_REASONS, 0)

    with source_path.open("r", encoding="utf-8") as file:
        for line_number, line in enumerate(file, start=1):
            try:
                parsed = _parse_line_result(
                    line, source=str(source_path), line_number=line_number
                )
            except ParseLineError as exc:
                parse_error_count += 1
                parse_issue_counts[exc.reason] += 1
                continue

            records.append(parsed.record)
            for reason in parsed.issue_reasons:
                parse_issue_counts[reason] += 1

    return ParseFileResult(
        records=records,
        parse_error_count=parse_error_count,
        parse_issue_counts=parse_issue_counts,
    )
