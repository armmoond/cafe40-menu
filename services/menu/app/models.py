"""SQLAlchemy models ported from the Django menu application."""

from __future__ import annotations

from datetime import date, datetime
from typing import List, Optional

from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Table,
    Text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    """Declarative base."""


class TimestampMixin:
    """Reusable timestamp columns."""

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )


menu_item_tags = Table(
    "menu_item_tags",
    Base.metadata,
    Column("menu_item_id", ForeignKey("menu_items.id", ondelete="CASCADE"), primary_key=True),
    Column("dietary_tag_id", ForeignKey("dietary_tags.id", ondelete="CASCADE"), primary_key=True),
)


class Category(TimestampMixin, Base):
    """Menu category."""

    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    menu_items: Mapped[List["MenuItem"]] = relationship(back_populates="category")


class DietaryTag(TimestampMixin, Base):
    """Dietary tag applied to menu items."""

    __tablename__ = "dietary_tags"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    badge_color: Mapped[str] = mapped_column(String(16), default="#24402e")

    menu_items: Mapped[List["MenuItem"]] = relationship(
        secondary=menu_item_tags,
        back_populates="dietary_tags",
    )


class MenuItem(TimestampMixin, Base):
    """Individual menu item."""

    __tablename__ = "menu_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    category_id: Mapped[int | None] = mapped_column(ForeignKey("categories.id"), nullable=True)
    category: Mapped[Optional[Category]] = relationship(back_populates="menu_items")

    base_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    current_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    dynamic_price_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    dynamic_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)

    seasonal_start: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    seasonal_end: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True)

    image_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)

    dietary_tags: Mapped[List[DietaryTag]] = relationship(
        secondary=menu_item_tags,
        back_populates="menu_items",
    )

