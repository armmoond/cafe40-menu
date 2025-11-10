"""Factory helpers to build the default Gemini agents."""

from __future__ import annotations

from typing import Dict

import google.generativeai as genai

from .gemini_agent import GeminiAgent


def _lead_prompt() -> str:
    return (
        "You are Alfred, the lead assistant and orchestrator."
        " Summarize supervisor goals, assign responsibilities,"
        " and request missing information when needed."
        " Always use the supervisor's language when possible."
    )


def _backend_prompt() -> str:
    return (
        "You are Robin, a senior backend architect."
        " Design APIs, database schemas, security considerations,"
        " and deployment steps. Provide concise yet actionable guidance,"
        " highlighting risks and mitigations."
    )


def _python_prompt() -> str:
    return (
        "You are the Python specialist covering analytics, ML/DL,"
        " automation, debugging, and security reviews."
        " Work closely with backend outputs to propose code samples,"
        " improvements, and testing strategies."
    )


def create_default_agents(model: genai.GenerativeModel) -> Dict[str, GeminiAgent]:
    """Build the default Alfred, Robin, and Python specialist agents."""

    return {
        "lead_assistant": GeminiAgent("Alfred", _lead_prompt(), model),
        "backend_architect": GeminiAgent("Robin", _backend_prompt(), model),
        "python_specialist": GeminiAgent("Python Specialist", _python_prompt(), model),
    }
