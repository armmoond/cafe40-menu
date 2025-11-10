"""Database models for the cafe menu domain."""

from __future__ import annotations

from decimal import Decimal
from typing import Optional

from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


class TimeStampedModel(models.Model):
    """Abstract base model that tracks creation and modification timestamps."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Category(TimeStampedModel):
    """High-level grouping for menu items (e.g., coffee, desserts)."""

    name = models.CharField(max_length=80, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "name"]
        verbose_name_plural = "Categories"

    def __str__(self) -> str:  # pragma: no cover - human readable representation
        return self.name


class DietaryTag(TimeStampedModel):
    """Tags that describe dietary attributes (vegan, gluten_free, etc.)."""

    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=80, unique=True, blank=True)
    description = models.TextField(blank=True)
    badge_color = models.CharField(max_length=20, blank=True, help_text="HEX color for UI badges")

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:  # pragma: no cover
        return self.name

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class MenuItem(TimeStampedModel):
    """Individual menu entry with optional dynamic pricing rules."""

    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="items")
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    description = models.TextField(blank=True)
    base_price = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    dynamic_price_enabled = models.BooleanField(default=False)
    dynamic_price = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Seasonal or promotional price when dynamic pricing is enabled.",
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    seasonal_start = models.DateField(null=True, blank=True)
    seasonal_end = models.DateField(null=True, blank=True)
    is_available = models.BooleanField(default=True)
    dietary_tags = models.ManyToManyField(DietaryTag, related_name="menu_items", blank=True)
    dietary_notes = models.JSONField(default=list, blank=True)
    calories = models.PositiveIntegerField(null=True, blank=True)
    image = models.ImageField(upload_to="menu_images/", null=True, blank=True)

    class Meta:
        ordering = ["category__display_order", "name"]
        unique_together = ("category", "name")

    def __str__(self) -> str:  # pragma: no cover
        return self.name

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def current_price(self) -> Decimal:
        """Return the active price considering seasonal adjustments."""

        if not self.dynamic_price_enabled:
            return self.base_price

        today = timezone.localdate()
        if (
            self.dynamic_price
            and self.seasonal_start
            and self.seasonal_end
            and self.seasonal_start <= today <= self.seasonal_end
        ):
            return self.dynamic_price

        return self.base_price

    current_price.short_description = "Current price"  # type: ignore[attr-defined]


class SiteSettings(TimeStampedModel):
    """Singleton-style settings for the cafe brand."""

    cafe_name = models.CharField(max_length=120, default="40")
    contact_email = models.EmailField(blank=True, null=True)
    support_phone = models.CharField(max_length=40, blank=True)
    announcement = models.TextField(blank=True)
    primary_menu_url = models.URLField(
        blank=True,
        help_text="Public URL rendered inside generated QR codes.",
    )
    is_accepting_orders = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "Site settings"

    def __str__(self) -> str:  # pragma: no cover
        return self.cafe_name

    @classmethod
    def get_menu_url(cls) -> Optional[str]:
        instance = cls.objects.order_by("-updated_at").first()
        return instance.primary_menu_url if instance else None
