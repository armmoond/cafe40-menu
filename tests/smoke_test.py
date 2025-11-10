"""Smoke tests for the Gemini-based architecture."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from src.agents import GeminiAgent, create_default_agents
from src.utils import ConversationLogger


class StubResponse:
    def __init__(self, text: str) -> None:
        self.text = text


class StubModel:
    def __init__(self, response_text: str = "stub response") -> None:
        self.response_text = response_text
        self.last_prompt = None

    def generate_content(self, prompt: str) -> StubResponse:
        self.last_prompt = prompt
        return StubResponse(self.response_text)


class SmokeTest(unittest.TestCase):
    def test_gemini_agent_responds_with_stub(self) -> None:
        model = StubModel("acknowledged")
        agent = GeminiAgent("Tester", "You are testing.", model)
        reply = agent.respond("Do something useful")
        self.assertEqual(reply, "acknowledged")
        self.assertIn("Do something useful", model.last_prompt)

    def test_factory_creates_named_agents(self) -> None:
        model = StubModel()
        agents = create_default_agents(model)
        self.assertEqual({"lead_assistant", "backend_architect", "python_specialist"}, set(agents.keys()))
        self.assertEqual(agents["lead_assistant"].name, "Alfred")

    def test_conversation_logger_language_detection(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            logger = ConversationLogger(tmpdir)
            messages = [
                {"role": "Lead", "content": "Hello team, this message is written in English."},
                {"role": "Alfred", "content": "سلام دوستان! این پیام فارسی است."},
                {"role": "Robin", "content": "Bonjour à tous, ceci est un message français."},
            ]
            log_path = logger.log(messages, metadata={"case": "language"})
            data = json.loads(Path(log_path).read_text(encoding="utf-8"))
            languages = [entry.get("language") for entry in data["messages"]]
            self.assertIn("en", languages)
            self.assertIn("fa", languages)
            self.assertIn("fr", languages)


if __name__ == "__main__":
    unittest.main()
