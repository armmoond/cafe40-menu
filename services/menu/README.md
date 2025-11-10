# Menu Microservice

خدمت «Menu Service» نسخه‌ی مستقل منو در معماری میکروسرویس‌های کافه ۴۰ است. این سرویس با FastAPI و SQLAlchemy ساخته شده و مدل‌های Django موجود (دسته‌بندی‌ها، تگ‌های غذایی و آیتم‌های منو) را به طرحی ماژولار منتقل می‌کند.

## ویژگی‌ها
- الگوی اجرای مستقل با محیط مجازی جداگانه.
- اتصال دیتابیس از طریق `MENU_DATABASE_URL` (پیش‌فرض SQLite برای توسعه).
- مسیرهای REST برای دسته‌بندی، تگ‌های غذایی و آیتم‌های منو.
- آمادهٔ اتصال به Gateway و سرویس‌های قیمت‌گذاری/پیشنهاد.
- آزمون سلامت و اسکلت pytest برای توسعهٔ بعدی.

## راه‌اندازی
```bash
cd services/menu
python3 -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install -r requirements.txt
```

در فایل `.env` (اختیاری) متغیرهای زیر را می‌توانید تنظیم کنید:
```
MENU_DATABASE_URL=sqlite+aiosqlite:///absolute/path/to/menu.db
CORS_ALLOW_ORIGINS=["http://localhost:5173"]
```

برای اتصال به PostgreSQL کافی است بسته‌ی `asyncpg` را نیز نصب کنید و مقدار `MENU_DATABASE_URL` را به فرم `postgresql+asyncpg://user:pass@host:port/dbname` تغییر دهید.

اجرای سرویس:
```bash
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8051 --reload
```

## تست
```bash
source .venv/bin/activate
pytest
```

## گام‌های بعدی
- اتصال این سرویس به API Gateway و هماهنگی با سرویس قیمت‌گذاری.
- مهاجرت دیتابیس با Alembic و همگام‌سازی با داده‌های Django فعلی.
- افزودن احراز هویت بر پایه‌ی JWT و محدودسازی نقش‌ها برای عملیات مدیریتی.

