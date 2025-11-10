"""Base Gemini agent wrapper for role-specific prompts."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, List, Optional, Sequence, Tuple

import google.generativeai as genai


ContextSection = Tuple[str, str]


@dataclass
class GeminiAgent:
    """Represents a named role that converses with Gemini."""

    name: str
    role_prompt: str
    model: genai.GenerativeModel

    def respond(
        self,
        task_instruction: str,
        *,
        context_sections: Optional[Sequence[ContextSection]] = None,
        extra_guidelines: Optional[Iterable[str]] = None,
    ) -> str:
        """Generate a response using the supplied instruction and context."""

        prompt_parts = [f"You are {self.name}.", self.role_prompt.strip(), ""]

        if context_sections:
            for title, content in context_sections:
                prompt_parts.append(f"### {title.strip()}\n{content.strip()}")
            prompt_parts.append("")

        prompt_parts.append("### Task")
        prompt_parts.append(task_instruction.strip())

        if extra_guidelines:
            prompt_parts.append("")
            prompt_parts.append("### Additional Guidelines")
            for guideline in extra_guidelines:
                prompt_parts.append(f"- {guideline.strip()}")

        prompt = "\n".join(prompt_parts).strip()

        response = self.model.generate_content(prompt)

        text = None
        try:
            text = getattr(response, "text", None)
        except ValueError:
            text = None

        if text:
            return text.strip()

        candidates = getattr(response, "candidates", None) or []
        safety_messages: List[str] = []

        for candidate in candidates:
            finish_reason = getattr(candidate, "finish_reason", None)
            if finish_reason == 2:
                ratings = getattr(candidate, "safety_ratings", None) or []
                details = ", ".join(
                    f"{getattr(r, 'category', 'unknown')}: {getattr(r, 'probability', 'unspecified')}"
                    for r in ratings
                )
                if details:
                    safety_messages.append(details)
                continue

            content = getattr(candidate, "content", None)
            if not content:
                continue

            parts = getattr(content, "parts", None)
            if not parts:
                continue

            accumulated = []
            for part in parts:
                part_text = getattr(part, "text", None)
                if part_text:
                    accumulated.append(part_text)
            if accumulated:
                return "\n".join(accumulated).strip()

        if safety_messages:
            return (
                "Response withheld by Gemini safety filters."
                " Categories: " + "; ".join(safety_messages)
            )

        return (
            "Gemini did not return usable text."
            " Consider rephrasing the prompt or reducing sensitivity."
        )
