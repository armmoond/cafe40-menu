# Load Testing Instructions (k6)

## پیش‌نیاز
- نصب `k6` (روی macOS می‌توان با `brew install k6` این کار را انجام داد) یا استفاده از تصویر رسمی Docker (`docker run --rm -i loadimpact/k6`).
- داشتن کاربر ادمین و دریافت توکن JWT برای نوشتن تنظیمات.

## اجرای سناریو
```bash
export BASE_URL=http://localhost:8000/api
export ACCESS_TOKEN="Bearer <your-jwt-token>"
k6 run ops/load-testing/k6_scenario.js
```

## توضیح مراحل
- مرحلهٔ گرم‌کردن (۱ دقیقه، ۲۰ کاربر همزمان)
- افزایش ترافیک تا ۱۰۰ و سپس ۲۰۰ کاربر همزمان
- آستانه‌ها: زمان پاسخ ۹۵ درصدی < ۵۰۰ms و نرخ خطای < ۲٪

## خروجی
کونسول k6، گراف‌هایی از زمان پاسخ، throughput و نرخ خطا را چاپ می‌کند. می‌توان خروجی را به InfluxDB/Grafana هم متصل کرد.
