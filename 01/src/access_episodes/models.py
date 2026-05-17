from __future__ import annotations

import json
from collections.abc import Iterable
from datetime import UTC, datetime
from hashlib import sha256
from typing import Annotated, Any, Literal, Self

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    computed_field,
    field_validator,
    model_validator,
)

EVENT_ID_VERSION = "event:v1"
RULE_SHA256_VERSION = "rule:v1"
_EVENT_ID_FIELD_SEPARATOR = "\x1f"
_EVENT_ID_LOG_SEPARATOR = "\x1e"

HexSha256 = Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]
NonEmptyString = Annotated[str, Field(min_length=1)]
HttpStatus = Annotated[int, Field(ge=0, le=599, strict=True)]
RuleKind = Literal["match", "burst"]
_MATCH_INT_FIELDS = frozenset({"line_number", "downstream_status"})
_MATCH_STRING_FIELDS = frozenset(
    {
        "log_id",
        "source",
        "raw_sha256",
        "client_host",
        "request_host",
        "request_method",
        "request_path",
        "user_agent",
    }
)


def _projection_part(value: object) -> str:
    if value is None:
        return "n:"
    if isinstance(value, str):
        return f"s:{len(value)}:{value}"
    if isinstance(value, int) and not isinstance(value, bool):
        return f"i:{value}"
    raise TypeError(f"unsupported projection value: {value!r}")


def _projection_key(namespace: str, parts: list[object]) -> str:
    return f"{namespace}:{'|'.join(_projection_part(part) for part in parts)}"


def _event_text_part(name: str, value: str) -> str:
    if not isinstance(value, str):
        raise TypeError(f"{name} must be a string")
    if not value:
        raise ValueError(f"{name} must be non-empty")
    return _projection_part(value)


def _event_datetime_part(name: str, value: datetime) -> str:
    if not isinstance(value, datetime):
        raise TypeError(f"{name} must be a datetime")
    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError(f"{name} must be timezone-aware")
    normalized = value.astimezone(UTC).replace(microsecond=0)
    return f"t:{normalized.isoformat().replace('+00:00', 'Z')}"


def event_id(
    rule_id: str,
    rule_sha256: str,
    actor_key: str,
    target_key: str,
    window_start: datetime,
    window_end: datetime,
    log_ids: Iterable[str],
) -> str:
    log_id_values = list(log_ids)
    if not log_id_values:
        raise ValueError("log_ids must contain at least one log_id")

    for log_id in log_id_values:
        _event_text_part("log_id", log_id)

    sorted_log_ids = [_projection_part(log_id) for log_id in sorted(log_id_values)]
    log_part = _EVENT_ID_LOG_SEPARATOR.join(sorted_log_ids)
    payload = _EVENT_ID_FIELD_SEPARATOR.join(
        [
            EVENT_ID_VERSION,
            _event_text_part("rule_id", rule_id),
            _event_text_part("rule_sha256", rule_sha256),
            _event_text_part("actor_key", actor_key),
            _event_text_part("target_key", target_key),
            _event_datetime_part("window_start", window_start),
            _event_datetime_part("window_end", window_end),
            f"l:{len(sorted_log_ids)}:{log_part}",
        ]
    )
    return sha256(payload.encode("utf-8")).hexdigest()


def _canonical_rule_json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def _coerce_match_int(field_name: str, value: Any) -> int:
    if isinstance(value, int) and not isinstance(value, bool):
        parsed = value
    elif isinstance(value, str):
        try:
            parsed = int(value)
        except ValueError as exc:
            raise ValueError(f"{field_name} match value must be an integer") from exc
    else:
        raise ValueError(f"{field_name} match value must be an integer")

    if field_name == "downstream_status" and not 0 <= parsed <= 599:
        raise ValueError("downstream_status match value must be between 0 and 599")
    if field_name == "line_number" and parsed < 1:
        raise ValueError("line_number match value must be greater than or equal to 1")
    return parsed


def _normalize_match(match: dict[str, Any]) -> dict[str, Any]:
    normalized: dict[str, Any] = {}
    for field_name, expected in match.items():
        if field_name.startswith("fields."):
            raw_field_name = field_name.removeprefix("fields.")
            if not raw_field_name:
                raise ValueError("raw match fields must use fields.<name>")
            normalized[field_name] = expected
            continue

        if field_name in _MATCH_INT_FIELDS:
            normalized[field_name] = _coerce_match_int(field_name, expected)
            continue

        if field_name in _MATCH_STRING_FIELDS:
            if not isinstance(expected, str):
                raise ValueError(f"{field_name} match value must be a string")
            normalized[field_name] = expected
            continue

        raise ValueError(
            f"unknown match field: {field_name}; use a canonical LogRecord field "
            "or fields.<raw_field>"
        )

    try:
        _canonical_rule_json(normalized)
    except TypeError as exc:
        raise ValueError("match values must be JSON-serializable") from exc
    return normalized


def _rule_sha256(rule: RuleSpec) -> str:
    payload = {
        "rule_id": rule.rule_id,
        "title": rule.title,
        "level": rule.level,
        "severity": rule.severity,
        "category": rule.category,
        "event_type": rule.event_type,
        "mitre_ids": rule.mitre_ids,
        "kind": rule.kind,
        "match": rule.match,
    }
    rule_json = _canonical_rule_json(payload)
    versioned = _EVENT_ID_FIELD_SEPARATOR.join([RULE_SHA256_VERSION, rule_json])
    return sha256(versioned.encode("utf-8")).hexdigest()


class ContractModel(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        frozen=True,
        str_strip_whitespace=True,
    )

    @field_validator("*", mode="after")
    @classmethod
    def normalize_datetimes(cls, value: Any) -> Any:
        if not isinstance(value, datetime):
            return value
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("datetime fields must be timezone-aware")
        return value.astimezone(UTC).replace(microsecond=0)


class LogRecord(ContractModel):
    log_id: NonEmptyString
    source: NonEmptyString
    line_number: int = Field(ge=1)
    raw_sha256: HexSha256
    observed_at: datetime
    client_host: str
    request_host: str
    request_method: str
    request_path: str
    downstream_status: HttpStatus
    user_agent: str
    fields: dict[str, Any]


def _actor_key(client_host: str) -> str:
    return _projection_key("actor:v1", [client_host])


class Actor(ContractModel):
    client_host: NonEmptyString
    actor_key: NonEmptyString

    @model_validator(mode="before")
    @classmethod
    def derive_actor_key(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        values = dict(data)
        if "client_host" in values and "actor_key" not in values:
            values["actor_key"] = _actor_key(_strip_input_string(values["client_host"]))
        return values

    @model_validator(mode="after")
    def validate_actor_key(self) -> Self:
        expected = _actor_key(self.client_host)
        if self.actor_key != expected:
            raise ValueError("actor_key must be derived from client_host")
        return self


def _target_key(
    host: str | None,
    path: str | None,
    method: str | None,
    status: int | None,
) -> str:
    return _projection_key("target:v1", [host, path, method, status])


def _strip_input_string(value: Any) -> Any:
    if isinstance(value, str):
        return value.strip()
    return value


class Target(ContractModel):
    host: str | None = None
    path: str | None = None
    method: str | None = None
    status: HttpStatus | None = None
    target_key: NonEmptyString

    @model_validator(mode="before")
    @classmethod
    def derive_target_key(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        values = dict(data)
        if "target_key" not in values:
            values["target_key"] = _target_key(
                _strip_input_string(values.get("host")),
                _strip_input_string(values.get("path")),
                _strip_input_string(values.get("method")),
                values.get("status"),
            )
        return values

    @model_validator(mode="after")
    def validate_target_key(self) -> Self:
        expected = _target_key(self.host, self.path, self.method, self.status)
        if self.target_key != expected:
            raise ValueError(
                "target_key must be derived from host, path, method, and status"
            )
        return self


class LogRef(ContractModel):
    log_id: NonEmptyString
    line_number: int = Field(ge=1)
    raw_sha256: HexSha256


class Evidence(ContractModel):
    log_count: int = Field(ge=1)
    log_refs: list[LogRef] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_log_count(self) -> Self:
        if self.log_count != len(self.log_refs):
            raise ValueError("log_count must match len(log_refs)")
        return self


class Event(ContractModel):
    event_id: HexSha256
    rule_id: NonEmptyString
    rule_sha256: HexSha256
    observed_at: datetime
    detected_at: datetime
    window_start: datetime
    window_end: datetime
    event_type: NonEmptyString
    category: NonEmptyString
    severity: NonEmptyString
    level: int = Field(ge=0)
    tags: list[str]
    actor: Actor
    target: Target
    rule_title: NonEmptyString
    evidence: Evidence

    @model_validator(mode="after")
    def validate_event_time(self) -> Self:
        if self.window_start > self.window_end:
            raise ValueError("window_start must be before or equal to window_end")
        if self.observed_at != self.window_end:
            raise ValueError("observed_at must equal window_end")
        return self


class RuleSpec(ContractModel):
    rule_id: NonEmptyString
    title: NonEmptyString
    level: int = Field(ge=0)
    severity: NonEmptyString
    category: NonEmptyString
    event_type: NonEmptyString
    mitre_ids: list[str]
    kind: RuleKind
    match: dict[str, Any] = Field(min_length=1)

    @field_validator("match", mode="after")
    @classmethod
    def normalize_match(cls, value: dict[str, Any]) -> dict[str, Any]:
        return _normalize_match(value)

    @computed_field
    @property
    def rule_sha256(self) -> str:
        return _rule_sha256(self)
