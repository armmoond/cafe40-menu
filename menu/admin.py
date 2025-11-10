"""Admin registrations for menu models."""

from __future__ import annotations

from django.contrib import admin
from django.contrib import messages
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _

from .forms import MenuItemAdminForm
from .models import Category, DietaryTag, MenuItem, SiteSettings


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "is_active", "display_order", "created_at")
    list_filter = ("is_active",)
    search_fields = ("name", "description")
    ordering = ("display_order", "name")
    save_as = True


@admin.register(DietaryTag)
class DietaryTagAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "badge_color", "created_at")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


class DietaryTagInline(admin.TabularInline):
    model = MenuItem.dietary_tags.through
    extra = 1
    autocomplete_fields = ("dietarytag",)


@admin.action(description=_("Mark selected items as available"))
def mark_available(modeladmin, request, queryset):
    updated = queryset.update(is_available=True)
    modeladmin.message_user(
        request,
        _(f"{updated} menu item(s) marked as available."),
        messages.SUCCESS,
    )


@admin.action(description=_("Mark selected items as unavailable"))
def mark_unavailable(modeladmin, request, queryset):
    updated = queryset.update(is_available=False)
    modeladmin.message_user(
        request,
        _(f"{updated} menu item(s) marked as unavailable."),
        messages.WARNING,
    )


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    form = MenuItemAdminForm
    list_display = (
        "name",
        "category",
        "is_available",
        "base_price",
        "dynamic_price_enabled",
        "current_price_display",
        "updated_at",
    )
    list_filter = (
        "category",
        "is_available",
        "dynamic_price_enabled",
        "dietary_tags",
    )
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [DietaryTagInline]
    autocomplete_fields = ("category",)
    readonly_fields = ("preview_image", "created_at", "updated_at", "current_price_admin")
    fieldsets = (
        (
            None,
            {
                "fields": (
                    "category",
                    "name",
                    "slug",
                    "description",
                    "image",
                    "preview_image",
                    "is_available",
                )
            },
        ),
        (
            "Pricing",
            {
                "fields": (
                    "base_price",
                    "dynamic_price_enabled",
                    "dynamic_price",
                    "seasonal_start",
                    "seasonal_end",
                    "current_price_admin",
                )
            },
        ),
        (
            "Dietary",
            {
                "fields": (
                    "dietary_tags",
                    "dietary_notes",
                    "calories",
                )
            },
        ),
        (
            "Metadata",
            {"fields": ("created_at", "updated_at")},
        ),
    )
    filter_horizontal = ("dietary_tags",)
    actions = (mark_available, mark_unavailable)

    @admin.display(description="Current price")
    def current_price_display(self, obj):
        return obj.current_price()

    @admin.display(description="Current price")
    def current_price_admin(self, obj):
        return obj.current_price()

    @admin.display(description="Preview")
    def preview_image(self, obj):  # pragma: no cover - simple markup helper
        if obj.image:
            return format_html('<img src="{}" width="120" style="border-radius:8px;" />', obj.image.url)
        return _("No image uploaded")


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ("cafe_name", "is_accepting_orders", "primary_menu_url", "updated_at")
    search_fields = ("cafe_name", "primary_menu_url")
    fieldsets = (
        (None, {"fields": ("cafe_name", "announcement")}),
        ("Contact", {"fields": ("contact_email", "support_phone")}),
        ("Operations", {"fields": ("primary_menu_url", "is_accepting_orders")}),
        ("Audit", {"fields": ("created_at", "updated_at")}),
    )
    readonly_fields = ("created_at", "updated_at")

    def has_add_permission(self, request):
        if SiteSettings.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


admin.site.site_header = "Cafe Menu Administration"
admin.site.site_title = "Cafe Menu Admin"
admin.site.index_title = "Welcome to Cafe Menu" 
