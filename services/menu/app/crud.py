"""CRUD helpers for the Menu microservice."""

from __future__ import annotations

from typing import Iterable, List, Optional

from sqlalchemy import select, update, delete
from sqlalchemy.exc import NoResultFound
from sqlalchemy.ext.asyncio import AsyncSession

from . import models
from .schemas import (
    CategoryCreate,
    CategoryUpdate,
    DietaryTagCreate,
    DietaryTagUpdate,
    MenuItemCreate,
    MenuItemUpdate,
)


# Category operations ----------------------------------------------------------------


async def list_categories(session: AsyncSession) -> List[models.Category]:
    result = await session.scalars(
        select(models.Category).order_by(models.Category.display_order, models.Category.name)
    )
    return list(result)


async def get_category(session: AsyncSession, category_id: int) -> models.Category | None:
    result = await session.scalars(
        select(models.Category).where(models.Category.id == category_id)
    )
    return result.one_or_none()


async def create_category(session: AsyncSession, payload: CategoryCreate) -> models.Category:
    category = models.Category(**payload.model_dump())
    session.add(category)
    await session.flush()
    await session.refresh(category)
    return category


async def update_category(
    session: AsyncSession,
    category: models.Category,
    payload: CategoryUpdate,
) -> models.Category:
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(category, field, value)
    await session.flush()
    await session.refresh(category)
    return category


async def delete_category(session: AsyncSession, category: models.Category) -> None:
    await session.delete(category)
    await session.flush()


# Dietary tag operations --------------------------------------------------------------


async def list_dietary_tags(session: AsyncSession) -> List[models.DietaryTag]:
    result = await session.scalars(
        select(models.DietaryTag).order_by(models.DietaryTag.name)
    )
    return list(result)


async def get_dietary_tag(session: AsyncSession, tag_id: int) -> models.DietaryTag | None:
    result = await session.scalars(
        select(models.DietaryTag).where(models.DietaryTag.id == tag_id)
    )
    return result.one_or_none()


async def create_dietary_tag(
    session: AsyncSession,
    payload: DietaryTagCreate,
) -> models.DietaryTag:
    tag = models.DietaryTag(**payload.model_dump())
    session.add(tag)
    await session.flush()
    await session.refresh(tag)
    return tag


async def update_dietary_tag(
    session: AsyncSession,
    tag: models.DietaryTag,
    payload: DietaryTagUpdate,
) -> models.DietaryTag:
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(tag, field, value)
    await session.flush()
    await session.refresh(tag)
    return tag


async def delete_dietary_tag(session: AsyncSession, tag: models.DietaryTag) -> None:
    await session.delete(tag)
    await session.flush()


# Menu item operations ---------------------------------------------------------------


async def list_menu_items(session: AsyncSession) -> List[models.MenuItem]:
    result = await session.scalars(
        select(models.MenuItem).order_by(models.MenuItem.name)
    )
    return list(result)


async def get_menu_item(session: AsyncSession, item_id: int) -> models.MenuItem | None:
    result = await session.scalars(
        select(models.MenuItem).where(models.MenuItem.id == item_id)
    )
    return result.one_or_none()


async def _load_tags(
    session: AsyncSession,
    tag_ids: Iterable[int],
) -> List[models.DietaryTag]:
    if not tag_ids:
        return []
    result = await session.scalars(
        select(models.DietaryTag).where(models.DietaryTag.id.in_(list(tag_ids)))
    )
    tags = list(result)
    if len(tags) != len(set(tag_ids)):
        found_ids = {tag.id for tag in tags}
        missing = [str(tag_id) for tag_id in tag_ids if tag_id not in found_ids]
        raise NoResultFound(f"Dietary tags not found: {', '.join(missing)}")
    return tags


async def create_menu_item(
    session: AsyncSession,
    payload: MenuItemCreate,
) -> models.MenuItem:
    data = payload.model_dump(exclude={"dietary_tag_ids"})
    item = models.MenuItem(**data)

    tags = await _load_tags(session, payload.dietary_tag_ids)
    item.dietary_tags[:] = tags

    session.add(item)
    await session.flush()
    await session.refresh(item)
    return item


async def update_menu_item(
    session: AsyncSession,
    item: models.MenuItem,
    payload: MenuItemUpdate,
) -> models.MenuItem:
    data = payload.model_dump(exclude_unset=True)

    tag_ids = data.pop("dietary_tag_ids", None)
    for field, value in data.items():
        setattr(item, field, value)

    if tag_ids is not None:
        tags = await _load_tags(session, tag_ids)
        item.dietary_tags[:] = tags

    await session.flush()
    await session.refresh(item)
    return item


async def delete_menu_item(session: AsyncSession, item: models.MenuItem) -> None:
    await session.delete(item)
    await session.flush()

