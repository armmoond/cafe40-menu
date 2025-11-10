"""FastAPI dependencies."""

from __future__ import annotations

from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession

from .database import session_scope


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """Provide an async database session per request."""

    async with session_scope() as session:
        yield session

