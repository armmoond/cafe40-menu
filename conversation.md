# Conversation and Project Record

این فایل شامل خلاصه‌ای از گفت‌وگو و تمام کدهای اساسی است تا بتوانی در Cursor Agent آن را بارگذاری کنی.

## خواسته‌ها (خلاصه)
- ساخت بک‌اند منوی کافه با Python, Django, Django REST Framework, PostgreSQL
- قابلیت آپلود تصویر برای آیتم‌ها
- نام کافه: "40"
- امن کردن لینک ادمین (بدون لینک قابل حدس)
- تست با Postman و استفاده از Cursor IDE
- خروجی: ZIP پروژه برای آپلود در Cursor

## فایل‌های مهم پروژه
- cafe_backend/settings.py
- cafe_backend/urls.py
- menu/models.py
- menu/serializers.py
- menu/views.py
- menu/urls.py
- requirements.txt

## نمونه درخواست Postman (آپلود تصویر)
POST /api/menu-items/
Body: form-data
  - name (text)
  - description (text)
  - price (text)
  - category (number)
  - image (file)
Headers:
  - Authorization: Bearer <access_token> (if protected)

## کدهای کلیدی (extract)
### models.py
```python
from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=50)

    def __str__(self):
        return self.name

class MenuItem(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='items')
    image = models.ImageField(upload_to='menu_images/', null=True, blank=True)

    def __str__(self):
        return self.name

class SiteSettings(models.Model):
    cafe_name = models.CharField(max_length=100, default='40')
    contact_email = models.EmailField(blank=True, null=True)
```

### serializers.py
```python
from rest_framework import serializers
from .models import Category, MenuItem, SiteSettings

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class MenuItemSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)
    class Meta:
        model = MenuItem
        fields = '__all__'
```

### views.py (important parts)
```python
from rest_framework import viewsets, permissions
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.exceptions import ValidationError

from .models import Category, MenuItem, SiteSettings
from .serializers import CategorySerializer, MenuItemSerializer, SiteSettingsSerializer

MAX_IMAGE_SIZE = 2 * 1024 * 1024  # 2MB

def validate_image(file):
    if file.size > MAX_IMAGE_SIZE:
        raise ValidationError("حجم تصویر نباید بیش از 2 مگابایت باشد.")
    allowed = ["image/jpeg", "image/png", "image/webp"]
    if getattr(file, 'content_type', None) and file.content_type not in allowed:
        raise ValidationError("فرمت تصویر باید jpg، png یا webp باشد.")
```

## نکات امنیتی
- مسیر ادمین از طریق متغیر محیطی ADMIN_URL تنظیم شود.
- از رمزهای قوی و 2FA برای ادمین استفاده کن.
- در production از S3 برای ذخیره فایل‌ها استفاده کن و ACL ها را درست کن.

## پایان
این فایل برای ارسال به Cursor Agent یا آپلود در GitHub/Gist مناسب است.
