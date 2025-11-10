"""Pydantic schemas for the Menu microservice."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional

from pydantic import BaseModel, Field


class ORMModel(BaseModel):
    """Base schema with ORM support."""

    model_config = dict(from_attributes=True)


class CategoryBase(BaseModel):
    name: str = Field(..., max_length=120)
    description: Optional[str] = None
    display_order: int = 0
    is_active: bool = True


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=120)
    description: Optional[str] = None
    display_order: Optional[int] = None
    is_active: Optional[bool] = None


class CategoryRead(ORMModel, CategoryBase):
    id: int
    created_at: datetime
    updated_at: datetime


class DietaryTagBase(BaseModel):
    name: str = Field(..., max_length=80)
    slug: str = Field(..., max_length=120)
    description: Optional[str] = None
    badge_color: str = Field(default="#24402e", max_length=16)


class DietaryTagCreate(DietaryTagBase):
    pass


class DietaryTagUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=80)
    slug: Optional[str] = Field(None, max_length=120)
    description: Optional[str] = None
    badge_color: Optional[str] = Field(None, max_length=16)


class DietaryTagRead(ORMModel, DietaryTagBase):
    id: int
    created_at: datetime
    updated_at: datetime


class MenuItemBase(BaseModel):
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    category_id: Optional[int] = None
    base_price: Optional[Decimal] = None
    current_price: Optional[Decimal] = None
    dynamic_price_enabled: bool = False
    dynamic_price: Optional[Decimal] = None
    seasonal_start: Optional[date] = None
    seasonal_end: Optional[date] = None
    is_available: bool = True
    image_url: Optional[str] = Field(None, max_length=512)
    dietary_tag_ids: List[int] = Field(default_factory=list)


class MenuItemCreate(MenuItemBase):
    pass


class MenuItemUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    category_id: Optional[int] = None
    base_price: Optional[Decimal] = None
    current_price: Optional[Decimal] = None
    dynamic_price_enabled: Optional[bool] = None
    dynamic_price: Optional[Decimal] = None
    seasonal_start: Optional[date] = None
    seasonal_end: Optional[date] = None
    is_available: Optional[bool] = None
    image_url: Optional[str] = Field(None, max_length=512)
    dietary_tag_ids: Optional[List[int]] = None


class MenuItemRead(ORMModel, MenuItemBase):
    id: int
    dietary_tags: List[DietaryTagRead]
    created_at: datetime
    updated_at: datetime

