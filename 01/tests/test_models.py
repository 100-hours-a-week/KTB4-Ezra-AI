from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from access_episodes import (
    Actor,
    Event,
    Evidence,
    LogRecord,
    LogRef,
    RuleSpec,
    Target,
    event_id,
)


SHA = "a" * 64
OTHER_SHA = "b" * 64


def log_ref(log_id: str = "log-1") -> LogRef:
    return LogRef(log_id=log_id, line_number=1, raw_sha256=SHA)


def rule_payload(**overrides: object) -> dict[str, object]:
    payload: dict[str, object] = {
        "rule_id": "rule-1",
        "title": "WordPress probe",
        "level": 3,
        "severity": "medium",
        "category": "web",
        "event_type": "probe",
        "mitre_ids": ["T1595"],
        "kind": "match",
        "match": {"request_path": "/wp-login.php", "downstream_status": 404},
    }
    payload.update(overrides)
    return payload


def event_payload(**overrides: object) -> dict[str, object]:
    observed_at = datetime(2026, 5, 17, 12, 0, tzinfo=UTC)
    payload: dict[str, object] = {
        "event_id": OTHER_SHA,
        "rule_id": "rule-1",
        "rule_sha256": SHA,
        "observed_at": observed_at,
        "detected_at": datetime(2026, 5, 17, 12, 1, tzinfo=UTC),
        "window_start": observed_at,
        "window_end": observed_at,
        "event_type": "scan",
        "category": "web",
        "severity": "low",
        "level": 1,
        "tags": [],
        "actor": {"client_host": "203.0.113.10"},
        "target": {
            "host": "example.com",
            "path": "/login",
            "method": "GET",
            "status": 404,
        },
        "rule_title": "Suspicious path",
        "evidence": {"log_count": 1, "log_refs": [log_ref()]},
    }
    payload.update(overrides)
    return payload


def test_datetime_fields_are_normalized_to_utc_seconds() -> None:
    observed_at = datetime(
        2026,
        5,
        17,
        21,
        0,
        1,
        987654,
        tzinfo=timezone(timedelta(hours=9)),
    )

    record = LogRecord(
        log_id="log-1",
        source="access.log",
        line_number=1,
        raw_sha256=SHA,
        observed_at=observed_at,
        client_host="203.0.113.10",
        request_host="example.com",
        request_method="GET",
        request_path="",
        downstream_status=400,
        user_agent="",
        fields={},
    )

    assert record.observed_at == datetime(2026, 5, 17, 12, 0, 1, tzinfo=UTC)


def test_naive_datetime_is_rejected() -> None:
    with pytest.raises(ValidationError):
        LogRecord(
            log_id="log-1",
            source="access.log",
            line_number=1,
            raw_sha256=SHA,
            observed_at=datetime(2026, 5, 17, 12, 0),
            client_host="203.0.113.10",
            request_host="example.com",
            request_method="GET",
            request_path="/",
            downstream_status=200,
            user_agent="",
            fields={},
        )


def test_actor_and_target_keys_are_derived() -> None:
    actor = Actor(client_host="203.0.113.10")
    target = Target(host=None, path="/login", method=None, status=None)

    assert actor.actor_key == "actor:v1:s:12:203.0.113.10"
    assert target.target_key == "target:v1:n:|s:6:/login|n:|n:"


def test_projection_keys_preserve_value_types() -> None:
    null_host = Target(host=None, path="/login", method=None, status=None)
    string_null_host = Target(host="null", path="/login", method=None, status=None)
    non_ascii_path = Target(host=None, path="/관리자", method=None, status=None)

    assert null_host.target_key != string_null_host.target_key
    assert non_ascii_path.target_key == "target:v1:n:|s:4:/관리자|n:|n:"


def test_event_id_is_stable_and_log_order_independent() -> None:
    window_start = datetime(2026, 5, 17, 12, 0, tzinfo=UTC)
    window_end = datetime(2026, 5, 17, 12, 5, tzinfo=UTC)

    first = event_id(
        "rule-1",
        SHA,
        "actor:v1:s:12:203.0.113.10",
        "target:v1:s:11:example.com|s:6:/login|s:3:GET|i:404",
        window_start,
        window_end,
        ["log-2", "log-1"],
    )
    repeated = event_id(
        "rule-1",
        SHA,
        "actor:v1:s:12:203.0.113.10",
        "target:v1:s:11:example.com|s:6:/login|s:3:GET|i:404",
        window_start,
        window_end,
        ["log-2", "log-1"],
    )
    reordered = event_id(
        "rule-1",
        SHA,
        "actor:v1:s:12:203.0.113.10",
        "target:v1:s:11:example.com|s:6:/login|s:3:GET|i:404",
        window_start,
        window_end,
        ["log-1", "log-2"],
    )

    assert first == repeated == reordered
    assert (
        first
        == "5e7311d9867f662d81b469f51366e2c9bac27131d5ea20d7c71f4a50751f001b"
    )


def test_event_id_normalizes_datetimes_to_utc_seconds() -> None:
    seoul = timezone(timedelta(hours=9))

    utc_id = event_id(
        "rule-1",
        SHA,
        "actor:v1:s:12:203.0.113.10",
        "target:v1:n:|s:6:/login|n:|n:",
        datetime(2026, 5, 17, 12, 0, tzinfo=UTC),
        datetime(2026, 5, 17, 12, 5, tzinfo=UTC),
        ["log-1"],
    )
    seoul_id = event_id(
        "rule-1",
        SHA,
        "actor:v1:s:12:203.0.113.10",
        "target:v1:n:|s:6:/login|n:|n:",
        datetime(2026, 5, 17, 21, 0, 0, 987654, tzinfo=seoul),
        datetime(2026, 5, 17, 21, 5, 0, 987654, tzinfo=seoul),
        ["log-1"],
    )

    assert utc_id == seoul_id


def test_event_id_rejects_naive_datetimes() -> None:
    with pytest.raises(ValueError, match="timezone-aware"):
        event_id(
            "rule-1",
            SHA,
            "actor:v1:s:12:203.0.113.10",
            "target:v1:n:|s:6:/login|n:|n:",
            datetime(2026, 5, 17, 12, 0),
            datetime(2026, 5, 17, 12, 5, tzinfo=UTC),
            ["log-1"],
        )


def test_actor_and_target_keys_must_match_projection() -> None:
    with pytest.raises(ValidationError):
        Actor(client_host="203.0.113.10", actor_key="actor:v1:[\"wrong\"]")

    with pytest.raises(ValidationError):
        Target(host=None, path="/login", method=None, status=None, target_key="wrong")


def test_target_status_must_be_an_integer() -> None:
    with pytest.raises(ValidationError):
        Target(host=None, path="/login", method=None, status="404")


def test_rule_sha256_is_derived_from_rule_content() -> None:
    first = RuleSpec(**rule_payload())
    repeated = RuleSpec(**rule_payload())
    changed = RuleSpec(**rule_payload(title="Changed WordPress probe"))

    assert first.rule_sha256 == repeated.rule_sha256
    assert first.rule_sha256 != changed.rule_sha256


def test_rule_sha256_rejects_external_input() -> None:
    with pytest.raises(ValidationError):
        RuleSpec(**rule_payload(rule_sha256=SHA))


def test_rule_match_must_not_be_empty() -> None:
    with pytest.raises(ValidationError):
        RuleSpec(**rule_payload(match={}))


def test_rule_match_rejects_unknown_unqualified_fields() -> None:
    with pytest.raises(ValidationError, match="unknown match field"):
        RuleSpec(**rule_payload(match={"request_pth": "/wp-login.php"}))


def test_rule_match_normalizes_canonical_integer_fields() -> None:
    rule = RuleSpec(**rule_payload(match={"downstream_status": "404"}))

    assert rule.match == {"downstream_status": 404}


def test_evidence_log_count_must_match_log_refs() -> None:
    with pytest.raises(ValidationError):
        Evidence(log_count=2, log_refs=[log_ref()])


def test_event_time_contract_is_enforced() -> None:
    later = datetime(2026, 5, 17, 12, 5, tzinfo=UTC)

    with pytest.raises(ValidationError):
        Event(**event_payload(observed_at=later))

    with pytest.raises(ValidationError):
        Event(**event_payload(window_start=later))


def test_event_allows_kind_agnostic_multi_log_window() -> None:
    window_start = datetime(2026, 5, 17, 11, 55, tzinfo=UTC)

    event = Event(**event_payload(window_start=window_start))

    assert event.window_start < event.window_end


def test_event_accepts_nested_contract_models() -> None:
    event = Event(**event_payload())

    assert event.observed_at == event.window_end
    assert event.actor.actor_key == "actor:v1:s:12:203.0.113.10"
    assert (
        event.target.target_key
        == "target:v1:s:11:example.com|s:6:/login|s:3:GET|i:404"
    )
