"""Utility helpers for storing conversation logs."""

from __future__ import annotations

import json
from datetime import UTC, datetime
from pathlib import Path
from typing import Any, Iterable, Mapping, MutableMapping, Sequence

from langdetect import DetectorFactory, LangDetectException, detect

DetectorFactory.seed = 42


class ConversationLogger:
    """Persist conversations and annotate them with language codes."""

    def __init__(self, log_dir: str | Path = "logs") -> None:
        self.log_dir = Path(log_dir)
        self.log_dir.mkdir(parents=True, exist_ok=True)

    def _serialize_message(self, message: Mapping[str, Any]) -> MutableMapping[str, Any]:
        role = message.get("role") or message.get("name") or "unknown"
        content = message.get("content")
        normalized_content = self._normalize_content(content)
        detected_language = self._detect_language(normalized_content)
        return {
            "role": role,
            "content": normalized_content,
            "language": detected_language,
        }

    def _normalize_content(self, content: Any) -> Any:
        if isinstance(content, Mapping):
            return {key: self._normalize_content(value) for key, value in content.items()}
        if isinstance(content, Sequence) and not isinstance(content, (str, bytes)):
            return [self._normalize_content(item) for item in content]
        return content

    @staticmethod
    def _flatten_text(content: Any) -> str:
        if isinstance(content, str):
            return content
        if isinstance(content, Mapping):
            return "\n".join(
                ConversationLogger._flatten_text(value) for value in content.values()
            )
        if isinstance(content, Sequence) and not isinstance(content, (bytes, bytearray)):
            return "\n".join(
                ConversationLogger._flatten_text(value) for value in content
            )
        return ""

    def _detect_language(self, content: Any) -> str | None:
        text = self._flatten_text(content).strip()
        if not text:
            return None
        try:
            return detect(text)
        except LangDetectException:
            return None

    def log(self, messages: Iterable[Mapping[str, Any]], metadata: Mapping[str, Any] | None = None) -> Path:
        timestamp = datetime.now(UTC).strftime("%Y%m%dT%H%M%SZ")
        log_path = self.log_dir / f"conversation_{timestamp}.json"

        payload = {
            "timestamp": timestamp,
            "metadata": metadata or {},
            "messages": [self._serialize_message(message) for message in messages],
        }

        log_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        return log_path
