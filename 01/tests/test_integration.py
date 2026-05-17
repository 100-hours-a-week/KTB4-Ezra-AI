import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

from access_episodes import (
    RuleSpec,
    RunSummary,
    detect,
    parse_file,
    summarize_run,
    write_jsonl,
)
from access_episodes.cli import main


def traefik_line_with(**overrides: object) -> str:
    data: dict[str, object] = {
        "ClientHost": "203.0.113.10",
        "RequestHost": "example.com",
        "RequestMethod": "GET",
        "RequestPath": "/wp-login.php",
        "DownstreamStatus": 404,
        "StartUTC": "2026-05-17T13:49:03Z",
        "request_User-Agent": "curl/8.0",
    }
    data.update(overrides)
    return json.dumps(data, separators=(",", ":"))


def rule_payload() -> dict[str, object]:
    return {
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


def rule_spec() -> RuleSpec:
    return RuleSpec(**rule_payload())


def run_detect_write(
    access_log: Path,
    events_path: Path,
    *,
    detected_at: datetime,
) -> tuple[RunSummary, set[str]]:
    parse_result = parse_file(access_log)
    events = detect(parse_result.records, [rule_spec()], detected_at=detected_at)
    write_result = write_jsonl(events, events_path)

    return (
        summarize_run(parse_result, write_result),
        {event.event_id for event in events},
    )


def test_detect_write_jsonl_is_idempotent_and_summary_exposes_parse_errors(
    tmp_path: Path,
) -> None:
    access_log = tmp_path / "access.log"
    access_log.write_text(
        f"{traefik_line_with()}\n"
        f"{traefik_line_with(RequestPath='/')}\n"
        "{broken\n",
        encoding="utf-8",
    )
    detected_at = datetime(2026, 5, 17, 14, 0, tzinfo=UTC)

    first_summary, first_event_ids = run_detect_write(
        access_log,
        tmp_path / "first-events.jsonl",
        detected_at=detected_at,
    )
    second_summary, second_event_ids = run_detect_write(
        access_log,
        tmp_path / "second-events.jsonl",
        detected_at=detected_at,
    )

    first_bytes = (tmp_path / "first-events.jsonl").read_bytes()
    second_bytes = (tmp_path / "second-events.jsonl").read_bytes()

    assert first_bytes == second_bytes
    assert first_event_ids == second_event_ids
    assert first_summary.parse_error_count == 1
    assert second_summary.parse_error_count == 1
    assert first_summary.parse_issue_counts["json_decode"] == 1
    assert first_summary.record_count == 2
    assert first_summary.event_count == 1
    assert first_summary.events_byte_count == len(first_bytes)

    _, replayed_event_ids = run_detect_write(
        access_log,
        tmp_path / "replayed-later-events.jsonl",
        detected_at=detected_at + timedelta(minutes=5),
    )

    assert replayed_event_ids == first_event_ids


def test_cli_detect_writes_events_jsonl_and_run_summary(tmp_path: Path) -> None:
    access_log = tmp_path / "access.log"
    access_log.write_text(
        f"{traefik_line_with()}\n"
        f"{traefik_line_with(RequestPath='/')}\n"
        "{broken\n",
        encoding="utf-8",
    )

    rules_dir = tmp_path / "rules"
    rules_dir.mkdir()
    (rules_dir / "wp-login-probe.json").write_text(
        json.dumps(rule_payload(), separators=(",", ":")),
        encoding="utf-8",
    )

    events_path = tmp_path / "memory" / "events" / "events.jsonl"
    summary_path = tmp_path / "memory" / "events" / "run-summary.json"

    exit_code = main(
        [
            "detect",
            str(access_log),
            "--rules",
            str(rules_dir),
            "--out",
            str(events_path),
            "--summary",
            str(summary_path),
            "--detected-at",
            "2026-05-17T14:00:00Z",
        ]
    )

    assert exit_code == 0
    event_lines = events_path.read_text(encoding="utf-8").splitlines()
    assert len(event_lines) == 1
    event = json.loads(event_lines[0])
    assert event["rule_id"] == "rule-1"
    assert event["detected_at"] == "2026-05-17T14:00:00Z"

    summary = json.loads(summary_path.read_text(encoding="utf-8"))
    assert summary["record_count"] == 2
    assert summary["parse_error_count"] == 1
    assert summary["parse_issue_counts"]["json_decode"] == 1
    assert summary["event_count"] == 1
    assert summary["events_path"] == str(events_path)
