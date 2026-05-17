from __future__ import annotations

from collections.abc import Iterable
from datetime import UTC, datetime
from typing import Any

from access_episodes.models import (
    Actor,
    Event,
    Evidence,
    LogRecord,
    LogRef,
    RuleSpec,
    Target,
    event_id,
)

_MISSING = object()


def _record_value(record: LogRecord, field_name: str) -> Any:
    if field_name.startswith("fields."):
        return record.fields.get(field_name.removeprefix("fields."), _MISSING)
    return getattr(record, field_name)


def _matches(record: LogRecord, match: dict[str, Any]) -> bool:
    for field_name, expected in match.items():
        if _record_value(record, field_name) != expected:
            return False
    return True


def _match_event(record: LogRecord, rule: RuleSpec, detected_at: datetime) -> Event:
    actor = Actor(client_host=record.client_host)
    target = Target(
        host=record.request_host,
        path=record.request_path,
        method=record.request_method,
        status=record.downstream_status,
    )
    log_ref = LogRef(
        log_id=record.log_id,
        line_number=record.line_number,
        raw_sha256=record.raw_sha256,
    )
    observed_at = record.observed_at

    return Event(
        event_id=event_id(
            rule.rule_id,
            rule.rule_sha256,
            actor.actor_key,
            target.target_key,
            observed_at,
            observed_at,
            [record.log_id],
        ),
        rule_id=rule.rule_id,
        rule_sha256=rule.rule_sha256,
        observed_at=observed_at,
        detected_at=detected_at,
        window_start=observed_at,
        window_end=observed_at,
        event_type=rule.event_type,
        category=rule.category,
        severity=rule.severity,
        level=rule.level,
        tags=list(rule.mitre_ids),
        actor=actor,
        target=target,
        rule_title=rule.title,
        evidence=Evidence(log_count=1, log_refs=[log_ref]),
    )


def detect(
    records: Iterable[LogRecord],
    rules: Iterable[RuleSpec],
    *,
    detected_at: datetime | None = None,
) -> list[Event]:
    event_detected_at = detected_at or datetime.now(UTC)
    record_values = list(records)
    events: list[Event] = []

    for rule in rules:
        if rule.kind != "match":
            raise NotImplementedError(f"rule kind is not supported yet: {rule.kind}")

        for record in record_values:
            if _matches(record, rule.match):
                events.append(_match_event(record, rule, event_detected_at))

    return events
