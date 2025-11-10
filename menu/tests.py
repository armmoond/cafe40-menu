"""Basic smoke tests for the menu API."""

from __future__ import annotations

from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, DietaryTag, MenuItem, SiteSettings


class MenuApiTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.admin = User.objects.create_superuser(
            username="admin",
            email="admin@example.com",
            password="testpass123",
        )
        self.category = Category.objects.create(name="Coffee")
        self.tag = DietaryTag.objects.create(name="Vegan")
        self.item = MenuItem.objects.create(
            category=self.category,
            name="Americano",
            base_price=Decimal("4.50"),
            dynamic_price_enabled=True,
            dynamic_price=Decimal("3.99"),
            seasonal_start=timezone.localdate(),
            seasonal_end=timezone.localdate(),
        )
        self.item.dietary_tags.add(self.tag)
        SiteSettings.objects.create(cafe_name="Cafe 40", primary_menu_url="https://example.com/menu")

    def test_menu_item_list(self):
        response = self.client.get(reverse("menuitem-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]["name"], "Americano")

    def test_qr_endpoint_returns_png(self):
        response = self.client.get(reverse("menu-qr"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response["Content-Type"], "image/png")

    def test_site_settings_singleton_create(self):
        payload = {
            "cafe_name": "Cafe Forty",
            "primary_menu_url": "https://example.org/menu",
        }
        self.client.force_authenticate(self.admin)
        response = self.client.post(reverse("sitesettings-list"), payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(SiteSettings.objects.count(), 1)
        self.assertEqual(SiteSettings.objects.first().primary_menu_url, payload["primary_menu_url"])
        self.client.force_authenticate(None)
