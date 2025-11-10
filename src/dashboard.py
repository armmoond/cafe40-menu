"""Text dashboard for reviewing conversation logs."""

from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path
from typing import List, Mapping


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Display a summary of conversation logs")
    parser.add_argument(
        "--log-dir",
        default="logs",
        help="Path to the log directory",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=5,
        help="Maximum number of log files to display",
    )
    return parser.parse_args()


def summarize_log(path: Path) -> Mapping[str, object]:
    data = json.loads(path.read_text(encoding="utf-8"))
    messages: List[Mapping[str, object]] = data.get("messages", [])
    language_counts = Counter()
    roles = set()

    for message in messages:
        language = message.get("language") or "unknown"
        language_counts[language] += 1
        roles.add(message.get("role", "unknown"))

    return {
        "file": path.name,
        "timestamp": data.get("timestamp"),
        "prompt": (data.get("metadata", {}) or {}).get("prompt"),
        "languages": dict(language_counts),
        "roles": sorted(role for role in roles if role is not None),
        "message_count": len(messages),
    }


def render_summary(summary: Mapping[str, object]) -> None:
    print("=" * 60)
    print(f"File: {summary['file']}")
    print(f"Timestamp: {summary.get('timestamp')}")
    prompt = summary.get("prompt")
    if prompt:
        print(f"Supervisor Prompt: {prompt}")
    print(f"Message Count: {summary['message_count']}")
    print("Languages:")
    for lang, count in summary["languages"].items():
        print(f"  - {lang}: {count}")
    print("Active Roles:")
    for role in summary["roles"]:
        print(f"  - {role}")


def main() -> None:
    args = parse_args()
    log_dir = Path(args.log_dir)
    if not log_dir.exists():
        print(f"Log directory {log_dir} not found.")
        return

    logs = sorted(log_dir.glob("conversation_*.json"), reverse=True)
    if not logs:
        print("No log files found.")
        return

    for path in logs[: args.limit]:
        summary = summarize_log(path)
        render_summary(summary)


if __name__ == "__main__":
    main()
