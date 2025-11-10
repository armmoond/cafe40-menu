"""Run the Gemini-based multi-agent workflow for the cafe menu project."""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Any, Dict

from .orchestrator import run_workflow
from .utils import ConversationLogger


EXAMPLE_PROMPT = (
    "Design a digital cafe menu platform with dynamic pricing, dietary tags,"
    " and recommendations for seasonal offerings."
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the Gemini-based multi-agent workflow")
    parser.add_argument(
        "--prompt",
        default=EXAMPLE_PROMPT,
        help="Supervisor message that kicks off the workflow.",
    )
    parser.add_argument(
        "--max-messages",
        type=int,
        default=6,
        help="Maximum number of messages allowed in the conversation log.",
    )
    parser.add_argument(
        "--log-dir",
        default="logs",
        help="Directory for storing conversation logs.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    conversation, summary = run_workflow(
        task=args.prompt,
        max_messages=args.max_messages,
    )

    logger = ConversationLogger(args.log_dir)
    metadata: Dict[str, Any] = {
        "prompt": args.prompt,
        "max_messages": args.max_messages,
        "agents": [msg["role"] for msg in conversation],
    }
    log_path = logger.log(messages=conversation, metadata=metadata)

    print("Workflow summary:\n")
    print(summary)
    print("\nConversation log saved to:", log_path)


if __name__ == "__main__":
    main()
