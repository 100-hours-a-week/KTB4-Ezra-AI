from datetime import UTC, datetime

import pytest

from access_episodes import LogRecord, RuleSpec, detect, event_id


SHA = "a" * 64


def log_record(**overrides: object) -> LogRecord:
    payload: dict[str, object] = {
        "log_id": "log-1",
        "source": "access.log",
        "line_number": 1,
        "raw_sha256": SHA,
        "observed_at": datetime(2026, 5, 17, 12, 0, tzinfo=UTC),
        "client_host": "203.0.113.10",
        "request_host": "example.com",
        "request_method": "GET",
        "request_path": "/wp-login.php",
        "downstream_status": 404,
        "user_agent": "curl/8.0",
        "fields": {
            "RequestPath": "/wp-login.php",
            "request_User-Agent": "curl/8.0",
        },
    }
    payload.update(overrides)
    return LogRecord(**payload)


def rule_spec(**overrides: object) -> RuleSpec:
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
    return RuleSpec(**payload)


def test_detect_match_emits_single_log_event() -> None:
    detected_at = datetime(2026, 5, 17, 12, 5, tzinfo=UTC)
    matching = log_record()
    non_matching = log_record(
        log_id="log-2",
        line_number=2,
        request_path="/",
        fields={"RequestPath": "/", "request_User-Agent": "curl/8.0"},
    )

    rule = rule_spec()

    events = detect([matching, non_matching], [rule], detected_at=detected_at)

    assert len(events) == 1
    event = events[0]
    assert event.rule_id == "rule-1"
    assert event.rule_sha256 == rule.rule_sha256
    assert event.rule_title == "WordPress probe"
    assert event.detected_at == detected_at
    assert event.observed_at == matching.observed_at
    assert event.window_start == matching.observed_at
    assert event.window_end == matching.observed_at
    assert event.event_type == "probe"
    assert event.category == "web"
    assert event.severity == "medium"
    assert event.level == 3
    assert event.tags == ["T1595"]
    assert event.actor.client_host == "203.0.113.10"
    assert event.target.host == "example.com"
    assert event.target.path == "/wp-login.php"
    assert event.target.method == "GET"
    assert event.target.status == 404
    assert event.evidence.log_count == 1
    assert event.evidence.log_refs[0].log_id == "log-1"
    assert event.event_id == event_id(
        "rule-1",
        rule.rule_sha256,
        event.actor.actor_key,
        event.target.target_key,
        matching.observed_at,
        matching.observed_at,
        ["log-1"],
    )


def test_detect_match_can_read_raw_fields() -> None:
    rule = rule_spec(
        match={
            "fields.RequestPath": "/wp-login.php",
            "fields.request_User-Agent": "curl/8.0",
        }
    )

    events = detect(
        [log_record()],
        [rule],
        detected_at=datetime(2026, 5, 17, tzinfo=UTC),
    )

    assert len(events) == 1


def test_detect_match_coerces_canonical_int_rule_values() -> None:
    rule = rule_spec(
        match={"request_path": "/wp-login.php", "downstream_status": "404"}
    )

    events = detect(
        [log_record()],
        [rule],
        detected_at=datetime(2026, 5, 17, tzinfo=UTC),
    )

    assert rule.match["downstream_status"] == 404
    assert len(events) == 1


def test_detect_match_rule_content_changes_event_id() -> None:
    record = log_record()
    detected_at = datetime(2026, 5, 17, tzinfo=UTC)
    first_rule = rule_spec(title="WordPress probe")
    changed_rule = rule_spec(title="Changed WordPress probe")

    first_event = detect([record], [first_rule], detected_at=detected_at)[0]
    changed_event = detect([record], [changed_rule], detected_at=detected_at)[0]

    assert first_rule.rule_sha256 != changed_rule.rule_sha256
    assert first_event.event_id != changed_event.event_id


def test_detect_match_requires_all_match_fields() -> None:
    rule = rule_spec(match={"request_path": "/wp-login.php", "request_method": "POST"})

    events = detect(
        [log_record()],
        [rule],
        detected_at=datetime(2026, 5, 17, tzinfo=UTC),
    )

    assert events == []


def test_detect_rejects_burst_until_implemented() -> None:
    rule = rule_spec(kind="burst")

    with pytest.raises(NotImplementedError, match="not supported yet: burst"):
        detect([log_record()], [rule], detected_at=datetime(2026, 5, 17, tzinfo=UTC))
