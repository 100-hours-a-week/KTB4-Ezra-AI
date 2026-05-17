from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from pathlib import Path

from access_episodes.models import Event
from access_episodes.parser import ParseFileResult


@dataclass(frozen=True)
class WriteJsonlResult:
    path: Path
    event_count: int
    byte_count: int


@dataclass(frozen=True)
class RunSummary:
    record_count: int
    parse_error_count: int
    parse_issue_counts: dict[str, int]
    event_count: int
    events_path: str
    events_byte_count: int


def write_jsonl(events: Iterable[Event], path: str | Path) -> WriteJsonlResult:
    output_path = Path(path)
    event_count = 0

    with output_path.open("w", encoding="utf-8", newline="\n") as file:
        for event in events:
            file.write(event.model_dump_json())
            file.write("\n")
            event_count += 1

    return WriteJsonlResult(
        path=output_path,
        event_count=event_count,
        byte_count=output_path.stat().st_size,
    )


def summarize_run(
    parse_result: ParseFileResult,
    write_result: WriteJsonlResult,
) -> RunSummary:
    return RunSummary(
        record_count=len(parse_result.records),
        parse_error_count=parse_result.parse_error_count,
        parse_issue_counts=dict(parse_result.parse_issue_counts),
        event_count=write_result.event_count,
        events_path=str(write_result.path),
        events_byte_count=write_result.byte_count,
    )
