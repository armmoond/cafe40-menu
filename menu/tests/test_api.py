from __future__ import annotations

import io
from decimal import Decimal

import pytest
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.test import APIClient

from menu.models import Category, DietaryTag, MenuItem, SiteSettings


@pytest.fixture
def api_client() -> APIClient:
    return APIClient()


@pytest.fixture
def admin_user(django_user_model):
    return django_user_model.objects.create_superuser(
        username="admin",
        email="admin@example.com",
        password="testpass123",
    )


@pytest.fixture
def access_token(api_client: APIClient, admin_user) -> str:
    response = api_client.post(
        reverse("token_obtain_pair"),
        {"username": admin_user.username, "password": "testpass123"},
        format="json",
    )
    assert response.status_code == status.HTTP_200_OK
    return response.data["access"]


@pytest.fixture
def category() -> Category:
    return Category.objects.create(name="Coffee")


@pytest.fixture
def dietary_tag() -> DietaryTag:
    return DietaryTag.objects.create(name="Gluten Free")


def create_test_image() -> io.BytesIO:
    image = Image.new("RGB", (100, 100), color="red")
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    buffer.seek(0)
    buffer.name = "test.png"
    return buffer


@pytest.mark.django_db
def test_menu_item_crud(api_client: APIClient, access_token: str, category: Category, dietary_tag: DietaryTag):
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access_token}")
    list_url = reverse("menuitem-list")

    response = api_client.get(list_url)
    assert response.status_code == status.HTTP_200_OK
    assert response.data == []

    image_file = create_test_image()
    from django.utils import timezone
    today = timezone.localdate()
    response = api_client.post(
        list_url,
        data={
            "category": category.id,
            "name": "Caramel Latte",
            "base_price": "6.20",
            "dynamic_price_enabled": True,
            "dynamic_price": "5.80",
            "seasonal_start": today.isoformat(),
            "seasonal_end": today.isoformat(),
            "dietary_tag_ids": [dietary_tag.id],
            "is_available": True,
            "image": image_file,
        },
        format="multipart",
    )
    assert response.status_code == status.HTTP_201_CREATED
    item_id = response.data["id"]

    detail_url = reverse("menuitem-detail", args=[item_id])
    response = api_client.get(detail_url)
    assert response.status_code == status.HTTP_200_OK
    assert response.data["name"] == "Caramel Latte"
    assert Decimal(response.data["current_price"]) == Decimal("5.80")

    response = api_client.patch(detail_url, data={"is_available": False}, format="json")
    assert response.status_code == status.HTTP_200_OK
    assert response.data["is_available"] is False

    response = api_client.delete(detail_url)
    assert response.status_code == status.HTTP_204_NO_CONTENT
    assert MenuItem.objects.count() == 0


@pytest.mark.django_db
def test_site_settings_singleton(api_client: APIClient, access_token: str):
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access_token}")
    url = reverse("sitesettings-list")

    payload = {
        "cafe_name": "Cafe Forty",
        "primary_menu_url": "https://example.com/menu",
        "is_accepting_orders": True,
    }
    response = api_client.post(url, payload, format="json")
    assert response.status_code == status.HTTP_201_CREATED
    assert SiteSettings.objects.count() == 1

    payload["announcement"] = "New seasonal offers!"
    response = api_client.post(url, payload, format="json")
    assert response.status_code == status.HTTP_201_CREATED
    assert SiteSettings.objects.count() == 1
    assert SiteSettings.objects.first().announcement == "New seasonal offers!"


@pytest.mark.django_db
def test_qr_code_endpoint(api_client: APIClient):
    url = reverse("menu-qr") + "?url=https://example.com/menu"
    response = api_client.get(url)
    assert response.status_code == status.HTTP_200_OK
    assert response["Content-Type"] == "image/png"
