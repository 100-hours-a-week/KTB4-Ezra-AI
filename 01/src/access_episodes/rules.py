from __future__ import annotations

import json
from collections.abc import Iterable
from pathlib import Path
from typing import Any

from access_episodes.models import RuleSpec


def _rule_paths(path: Path) -> list[Path]:
    if path.is_dir():
        return sorted(child for child in path.iterdir() if child.suffix == ".json")
    return [path]


def _load_rule_payloads(path: Path) -> list[dict[str, Any]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        payloads = data
    else:
        payloads = [data]

    if not all(isinstance(payload, dict) for payload in payloads):
        raise ValueError(f"rule file must contain an object or object array: {path}")
    return payloads


def load_rules(paths: Iterable[str | Path]) -> list[RuleSpec]:
    rules: list[RuleSpec] = []

    for path_value in paths:
        for path in _rule_paths(Path(path_value)):
            for payload in _load_rule_payloads(path):
                rules.append(RuleSpec(**payload))

    if not rules:
        raise ValueError("at least one rule is required")
    return rules
