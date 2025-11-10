"""Serializers for the cafe menu API."""

from __future__ import annotations

from typing import Iterable

from rest_framework import serializers

from .models import Category, DietaryTag, MenuItem, SiteSettings


class DietaryTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = DietaryTag
        fields = ["id", "name", "slug", "description", "badge_color", "created_at", "updated_at"]
        read_only_fields = ["slug", "created_at", "updated_at"]


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "description",
            "is_active",
            "display_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]


class MenuItemSerializer(serializers.ModelSerializer):
    dietary_tags = DietaryTagSerializer(many=True, read_only=True)
    dietary_tag_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        write_only=True,
        queryset=DietaryTag.objects.all(),
        source="dietary_tags",
        required=False,
    )
    current_price = serializers.DecimalField(max_digits=7, decimal_places=2, read_only=True)

    class Meta:
        model = MenuItem
        fields = [
            "id",
            "category",
            "name",
            "slug",
            "description",
            "base_price",
            "dynamic_price_enabled",
            "dynamic_price",
            "seasonal_start",
            "seasonal_end",
            "is_available",
            "dietary_tags",
            "dietary_tag_ids",
            "dietary_notes",
            "calories",
            "image",
            "current_price",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["slug", "created_at", "updated_at", "dietary_tags", "current_price"]

    def validate(self, attrs):
        dynamic_enabled = attrs.get("dynamic_price_enabled", getattr(self.instance, "dynamic_price_enabled", False))
        dynamic_price = attrs.get("dynamic_price", getattr(self.instance, "dynamic_price", None))
        start = attrs.get("seasonal_start", getattr(self.instance, "seasonal_start", None))
        end = attrs.get("seasonal_end", getattr(self.instance, "seasonal_end", None))

        if dynamic_enabled:
            if not all([dynamic_price, start, end]):
                raise serializers.ValidationError(
                    "Dynamic pricing requires dynamic_price, seasonal_start, and seasonal_end to be set."
                )
            if start and end and start > end:
                raise serializers.ValidationError("seasonal_start must be before seasonal_end.")
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["current_price"] = str(instance.current_price())
        return data


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "id",
            "cafe_name",
            "contact_email",
            "support_phone",
            "announcement",
            "primary_menu_url",
            "is_accepting_orders",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def validate_primary_menu_url(self, value: str) -> str:
        if value and not value.startswith(("http://", "https://")):
            raise serializers.ValidationError("URL must start with http:// or https://")
        return value

    def create(self, validated_data):
        # Enforce singleton behaviour by updating existing instance when present.
        SettingsModel = self.Meta.model
        existing = SettingsModel.objects.first()
        if existing:
            for field, value in validated_data.items():
                setattr(existing, field, value)
            existing.save()
            return existing
        return super().create(validated_data)

    def update(self, instance, validated_data):
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        return instance
