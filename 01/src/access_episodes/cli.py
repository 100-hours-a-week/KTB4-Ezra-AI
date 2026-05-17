from __future__ import annotations

import argparse
import json
from dataclasses import asdict
from datetime import datetime
from pathlib import Path
from typing import Sequence

from access_episodes.detector import detect
from access_episodes.parser import parse_file
from access_episodes.rules import load_rules
from access_episodes.writer import summarize_run, write_jsonl


def _parse_datetime(value: str) -> datetime:
    text = value
    if text.endswith("Z"):
        text = f"{text[:-1]}+00:00"

    try:
        parsed = datetime.fromisoformat(text)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(
            "expected an ISO 8601 datetime, e.g. 2026-05-17T14:00:00Z"
        ) from exc

    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise argparse.ArgumentTypeError("detected_at must include a timezone")
    return parsed


def _rule_inputs(args: argparse.Namespace) -> list[Path]:
    rule_inputs: list[Path] = []
    rule_inputs.extend(args.rules or [])
    rule_inputs.extend(args.rule or [])
    if not rule_inputs:
        raise ValueError("provide at least one --rules directory or --rule file")
    return rule_inputs


def _write_summary(summary_path: Path, summary: object) -> None:
    summary_path.parent.mkdir(parents=True, exist_ok=True)
    summary_json = json.dumps(
        asdict(summary),
        ensure_ascii=False,
        indent=2,
        sort_keys=True,
    )
    summary_path.write_text(f"{summary_json}\n", encoding="utf-8")


def _run_detect(args: argparse.Namespace) -> int:
    parse_result = parse_file(args.access_log)
    rules = load_rules(_rule_inputs(args))
    events = detect(parse_result.records, rules, detected_at=args.detected_at)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    write_result = write_jsonl(events, args.out)
    _write_summary(args.summary, summarize_run(parse_result, write_result))
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="access-episodes",
        description="Extract security events from Traefik JSONL access logs.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    detect_parser = subparsers.add_parser(
        "detect",
        help="parse an access log, detect events, and write JSONL output",
    )
    detect_parser.add_argument("access_log", type=Path)
    detect_parser.add_argument(
        "--rules",
        action="append",
        type=Path,
        help="directory containing JSON RuleSpec files",
    )
    detect_parser.add_argument(
        "--rule",
        action="append",
        type=Path,
        help="single JSON RuleSpec file",
    )
    detect_parser.add_argument("--out", required=True, type=Path)
    detect_parser.add_argument("--summary", required=True, type=Path)
    detect_parser.add_argument("--detected-at", type=_parse_datetime)
    detect_parser.set_defaults(handler=_run_detect)

    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        return args.handler(args)
    except Exception as exc:
        parser.error(str(exc))
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
