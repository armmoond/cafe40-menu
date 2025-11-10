"""Configuration helpers for Gemini environment variables."""

from __future__ import annotations

import os
from typing import Any, Dict

from dotenv import load_dotenv


load_dotenv()


def gemini_api_key() -> str:
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not set. Please configure your environment.")
    return key


def gemini_model_name() -> str:
    return os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


def generation_config() -> Dict[str, Any]:
    return {
        "temperature": float(os.getenv("GEMINI_TEMPERATURE", "0.4")),
        "top_p": float(os.getenv("GEMINI_TOP_P", "0.95")),
        "max_output_tokens": int(os.getenv("GEMINI_MAX_OUTPUT_TOKENS", "2048")),
    }
