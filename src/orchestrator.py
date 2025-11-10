"""Coordinate conversation between the Gemini agents."""

from __future__ import annotations

from typing import Dict, List, Tuple

from .agents import create_default_agents
from .gemini_client import build_model

Conversation = List[Dict[str, str]]


def _append(conversation: Conversation, role: str, content: str) -> None:
    conversation.append({"role": role, "content": content.strip()})


def run_workflow(task: str, *, max_messages: int = 6) -> Tuple[Conversation, str]:
    """Execute the workflow within a message budget."""

    model = build_model()
    agents = create_default_agents(model)

    conversation: Conversation = []
    _append(conversation, "supervisor", task)

    if len(conversation) >= max_messages:
        return conversation, "Message limit reached before processing."

    plan = agents["lead_assistant"].respond(
        task_instruction=task,
        extra_guidelines=[
            "Outline the approach step by step",
            "Ask for clarification only if requirements are ambiguous",
        ],
    )
    _append(conversation, "Alfred", plan)

    if len(conversation) >= max_messages:
        return conversation, plan

    backend = agents["backend_architect"].respond(
        task_instruction="Design backend architecture, APIs, security, and deployment plan",
        context_sections=[("Supervisor Task", task), ("Lead Assistant Plan", plan)],
        extra_guidelines=[
            "Highlight security and scalability considerations",
            "Recommend database/storage choices",
        ],
    )
    _append(conversation, "Robin", backend)

    if len(conversation) >= max_messages:
        return conversation, backend

    python_notes = agents["python_specialist"].respond(
        task_instruction="Provide Python-focused insights, tooling, ML/analytics additions, and tests",
        context_sections=[
            ("Supervisor Task", task),
            ("Lead Assistant Plan", plan),
            ("Backend Blueprint", backend),
        ],
        extra_guidelines=[
            "Suggest scripts or libraries",
            "Call out potential risks or debugging tips",
        ],
    )
    _append(conversation, "Python Specialist", python_notes)

    if len(conversation) >= max_messages:
        return conversation, python_notes

    summary = agents["lead_assistant"].respond(
        task_instruction="Synthesize the team responses into an actionable summary",
        context_sections=[
            ("Supervisor Task", task),
            ("Backend Blueprint", backend),
            ("Python Insights", python_notes),
        ],
        extra_guidelines=[
            "List next steps",
            "Mention risks or open questions",
        ],
    )
    _append(conversation, "Alfred", summary)

    return conversation, summary
