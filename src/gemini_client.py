"""Configure the shared Gemini model used by the agents."""

from __future__ import annotations

import google.generativeai as genai

from .config import gemini_api_key, gemini_model_name, generation_config


def build_model() -> genai.GenerativeModel:
    """Create and return a configured `GenerativeModel` instance."""

    genai.configure(api_key=gemini_api_key())
    return genai.GenerativeModel(
        model_name=gemini_model_name(),
        generation_config=generation_config(),
    )
