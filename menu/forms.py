"""Admin forms with additional validation logic."""

from __future__ import annotations

from decimal import Decimal

from django import forms

from .models import MenuItem


class MenuItemAdminForm(forms.ModelForm):
    """Ensure dynamic pricing fields stay consistent in the admin UI."""

    class Meta:
        model = MenuItem
        fields = "__all__"

    def clean(self):
        cleaned_data = super().clean()
        dynamic_enabled = cleaned_data.get("dynamic_price_enabled")
        dynamic_price = cleaned_data.get("dynamic_price")
        seasonal_start = cleaned_data.get("seasonal_start")
        seasonal_end = cleaned_data.get("seasonal_end")
        base_price = cleaned_data.get("base_price") or Decimal("0")

        if dynamic_enabled:
            if not dynamic_price:
                self.add_error("dynamic_price", "Dynamic price is required when dynamic pricing is enabled.")
            if seasonal_start and seasonal_end and seasonal_start > seasonal_end:
                self.add_error("seasonal_start", "Seasonal start date must be before seasonal end date.")
            if dynamic_price and dynamic_price <= Decimal("0"):
                self.add_error("dynamic_price", "Dynamic price must be greater than zero.")
        else:
            cleaned_data["dynamic_price"] = None
            cleaned_data["seasonal_start"] = None
            cleaned_data["seasonal_end"] = None

        if base_price <= Decimal("0"):
            self.add_error("base_price", "Base price must be greater than zero.")

        return cleaned_data
