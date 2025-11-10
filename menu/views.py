"""API views for the cafe menu system."""

from __future__ import annotations

from io import BytesIO

import qrcode
from django.http import HttpResponse
from django.utils.translation import gettext_lazy as _
from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, MultiPartParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, DietaryTag, MenuItem, SiteSettings
from .serializers import (
    CategorySerializer,
    DietaryTagSerializer,
    MenuItemSerializer,
    SiteSettingsSerializer,
)

MAX_IMAGE_SIZE = 2 * 1024 * 1024  # 2MB
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _validate_image(file_obj) -> None:
    if file_obj.size > MAX_IMAGE_SIZE:
        raise ValidationError(_("Image size must be 2MB or less."))
    content_type = getattr(file_obj, "content_type", None)
    if content_type and content_type not in ALLOWED_IMAGE_TYPES:
        raise ValidationError(_("Image format must be JPG, PNG, or WEBP."))


class BaseViewSet(viewsets.ModelViewSet):
    """Base class providing common queryset optimisations."""

    def get_queryset(self):  # pragma: no cover - wrapper stays simple
        return super().get_queryset()


class CategoryViewSet(BaseViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)


class DietaryTagViewSet(BaseViewSet):
    queryset = DietaryTag.objects.all()
    serializer_class = DietaryTagSerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)


class MenuItemViewSet(BaseViewSet):
    queryset = (
        MenuItem.objects.select_related("category")
        .prefetch_related("dietary_tags")
        .order_by("category__display_order", "name")
    )
    serializer_class = MenuItemSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

    def perform_create(self, serializer):
        image = self.request.FILES.get("image")
        if image:
            _validate_image(image)
        instance = serializer.save()
        return instance

    def perform_update(self, serializer):
        image = self.request.FILES.get("image")
        if image:
            _validate_image(image)
        return serializer.save()


class SiteSettingsViewSet(BaseViewSet):
    queryset = SiteSettings.objects.all()
    serializer_class = SiteSettingsSerializer
    permission_classes = (permissions.IsAdminUser,)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()
        headers = self.get_success_headers(serializer.data)
        return Response(
            self.get_serializer(instance).data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )


class MenuQRCodeView(APIView):
    """Generate a QR code that points to the public menu URL."""

    permission_classes = (permissions.AllowAny,)

    def get(self, request, *args, **kwargs) -> HttpResponse:
        explicit_url = request.query_params.get("url")
        menu_url = explicit_url or SiteSettings.get_menu_url()
        if not menu_url:
            menu_url = request.build_absolute_uri("/")

        img = qrcode.make(menu_url)
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)

        response = HttpResponse(buffer.getvalue(), content_type="image/png")
        response["Cache-Control"] = "public, max-age=3600"
        response["Content-Disposition"] = "inline; filename=menu-qr.png"
        return response
