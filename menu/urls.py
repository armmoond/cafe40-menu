"""URL configuration for the menu app."""

from __future__ import annotations

from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    CategoryViewSet,
    DietaryTagViewSet,
    MenuItemViewSet,
    MenuQRCodeView,
    SiteSettingsViewSet,
)

router = DefaultRouter()
router.register(r"categories", CategoryViewSet)
router.register(r"dietary-tags", DietaryTagViewSet)
router.register(r"menu-items", MenuItemViewSet)
router.register(r"site-settings", SiteSettingsViewSet)

urlpatterns = [
    path("qr/menu/", MenuQRCodeView.as_view(), name="menu-qr"),
]

urlpatterns += router.urls
