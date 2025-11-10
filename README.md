<<<<<<< HEAD
# cafe40-menu
Short text about the project, e.g. Cafe 40 digital menu frontend.
=======
# پروژه MENU – راهنمای کامل تحویل

این مخزن شامل تمام اجزای سامانه‌ی «منوی ۴۰ کافه» است: بک‌اند Django + PostgreSQL، فرانت‌اند React (PWA)، داشبورد مدیریتی، تست‌ها، اسکریپت‌ها و مستندات Team A (Alfred، Robin و Python Specialist). این راهنما برای تحویل سریع به اعضای تیم و شروع توسعه در هر دستگاه نوشته شده است.

---
## 1. نمای کلی اجزا
- **بک‌اند:** `cafe_backend/`, `menu/` (Django 5، DRF، JWT، QR Code، drf-spectacular، Sentry)
- **فرانت‌اند مشتری:** `frontend-react/src/components/*` (React + Vite + Tailwind، PWA، QR Section)
- **داشبورد مدیریت:** `frontend-react/src/admin/*` (ورود JWT، CRUD منو/دسته/تگ/تنظیمات)
- **عامل‌ها و اتوماسیون Team A:** `src/agents/*`، `src/orchestrator.py`
- **زیرساخت و عملیات:** `.github/workflows/ci.yml`, `ops/` (Lighthouse، k6، Postman)، `scripts/` (اجرای سریع dev)
- **مستندات:** `docs/architecture.md`, READMEهای بخش‌های مختلف، گزارش‌ها در `logs/`

---
## 2. راه‌اندازی سریع (محیط توسعه)
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd frontend-react
npm install
```
- بک‌اند محلی: `python manage.py runserver 0.0.0.0:8000`
- فرانت‌اند محلی: `npm run dev -- --host`
- اسکریپت‌های آماده (پورت تصادفی، 127.0.0.1): `./scripts/dev_backend.sh` و `../scripts/dev_frontend.sh`

### دسترسی‌های پرکاربرد
| مسیر | توضیح |
| --- | --- |
| `http://localhost:8030/api/` | API اصلی (CRUD منو، دسته، تگ، تنظیمات) |
| `http://localhost:8030/api/docs/swagger/` | مستندات Swagger |
| `http://localhost:8030/api/docs/redoc/` | مستندات Redoc |
| `http://localhost:8030/api/qr/menu/` | QR ثابت (PNG، وابسته به primary_menu_url) |
| `http://localhost:8030/api/qr/menu/?url=http://localhost:5180/` | QR پویا (PNG) |
| `http://localhost:5180/` | رابط مشتری (dev) |
| `http://localhost:5180/admin` | داشبورد مدیریت (dev) |

---
## 3. اجرای مشترک روی شبکه (آیفون / QR)
برای آزمایش روی تلفن همراه یا به اشتراک‌گذاری QR در شبکه‌ی محلی:
```bash
# ترمینال ۱
cd /Users/ahmadsmacbookpro/Desktop/MENU
source .venv/bin/activate
python manage.py runserver 0.0.0.0:8030

# ترمینال ۲
cd /Users/ahmadsmacbookpro/Desktop/MENU/frontend-react
npm run dev -- --host 0.0.0.0 --port 5180
```
1. فایل `frontend-react/.env.local` را روی `VITE_API_BASE=http://<IP-میزبان>:8030/api` قرار دهید (مثال: `http://192.168.1.110:8030/api`).
2. اگر قبلاً وب‌اپ را باز کرده‌اید، یک‌بار در مرورگر بنویسید `localStorage.setItem("cafe_menu_base", "http://<IP-میزبان>:8030/api")` و صفحه را رفرش کنید.
3. آدرس‌های تست:
   - مشتری: `http://192.168.1.110:5180/`
   - پنل مدیر: `http://192.168.1.110:5180/admin`
   - QR نمونه: `http://192.168.1.110:8030/api/qr/menu/?url=http://192.168.1.110:5180/`

---
## 4. مدیریت QR و Site Settings
برای ذخیره‌ی دائمی URL منو (بدون نیاز به پارامتر در QR):
```bash
# دریافت توکن ادمین
curl -X POST http://<HOST>:8030/api/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "your-password"}'

# ثبت primary_menu_url
curl -X PATCH http://<HOST>:8030/api/site-settings/1/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"primary_menu_url": "http://<HOST>:5180/"}'
```
تست موفق QR باید پاسخ 200 با نوع `image/png` بدهد:
```bash
curl -I "http://192.168.1.110:8030/api/qr/menu/?url=http://192.168.1.110:5180/"
```

---
## 5. ابزارهای توسعه و تست
- lint فرانت‌اند: `npx eslint "src/**/*.{ts,tsx}"`
- build فرانت‌اند: `npm run build`
- جمع‌آوری فایل‌های استاتیک: `python manage.py collectstatic --noinput`
- تست دستی شبکه با `curl` (QR، Swagger، صفحات)
- مستند معماری: `docs/architecture.md`

---
## 6. چک‌لیست استقرار
1. متغیرهای محیطی تولید (`DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `DATABASE_URL`, مقادیر Sentry و Throttling) را تنظیم کنید.
2. اگر Docker دردسترس است:
   ```bash
   docker compose up --build -d
   docker compose logs web
   docker compose exec web python manage.py migrate
   docker compose exec web python manage.py check --deploy
   ```
3. پس از استقرار، QR endpoint و `primary_menu_url` را بررسی و مقداردهی کنید.
4. در صورت نیاز، pipeline CI (فایل `.github/workflows/ci.yml`) را برای build فرانت‌اند و تست Playwright تکمیل کنید.

---
## 7. بسته‌بندی و تحویل
- زیپ آماده بدون `.venv`: `MENU-clean.zip`
- اگر خواستید خودتان زیپ بگیرید:
  ```bash
  cd /Users/ahmadsmacbookpro/Desktop
  zip -r MENU-clean.zip MENU -x 'MENU/.venv/*'
  ```
- پس از دریافت زیپ:
  ```bash
  cd MENU
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt
  cd frontend-react
  npm install
  ```

---
## 8. جمع‌بندی وضعیت فعلی
- ساختار پروژه تمیز و مستند است؛ Team A (Alfred, Robin, Python Specialist) در `src/agents/` آماده‌ی فعالیت هستند.
- اجرای محلی و موبایلی (8030/5180) تست شده و QR تصویر معتبر می‌دهد.
- READMEها، اسکریپت‌ها و پوشه‌ی `docs/` تمام گام‌های لازم برای ادامه‌ی توسعه یا استقرار را پوشش می‌دهند.

## 9. گام‌های بعدی پیشنهادی
- در محیط production، مقدار `primary_menu_url` را با توکن ادمین تنظیم کنید.
- روی سرور Dockerدار، استقرار کامل (`docker compose up --build -d`) و تست QR/Swagger را اجرا کنید.
- در صورت نیاز، lint را وارد CI کرده و قوانین Tailwind را نهایی کنید.
>>>>>>> 93871da (Initial project)
