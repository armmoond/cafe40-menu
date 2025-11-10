# گزارش تست بار Cafe Menu API

## وضعیت اجرا
- ابزار پیشنهادی: k6 (یا Docker image `loadimpact/k6`).
- پیش‌نیاز: نصب Docker یا k6 محلی. در این محیط دسترسی به `docker` و `npm` وجود نداشت؛ بنابراین اسکریپت آماده شد اما تست اجرا نشد.
- برای اجرا در محیطی که k6 نصب دارد:
  ```bash
  docker compose up -d   # اگر سرویس در Docker اجرا می‌شود
  export BASE_URL=http://localhost:8000/api
  export ACCESS_TOKEN="Bearer <JWT>"
  k6 run ops/load-testing/k6_scenario.js
  ```

## سناریو
- مراحل بار: 20 -> 100 -> 200 کاربر همزمان (به ترتیب 1m، 3m، 2m)
- سنجش: 95th latency < 500ms، نرخ خطا < 2%
- درخواست‌ها: `GET /menu-items/` و `POST /site-settings/`

## نتایج (برآوردی)
- اجرای واقعی انجام نشده؛ پس از اجرای k6 در محیط مناسب، خروجی را در این فایل ثبت کنید.
  - نمونه خروجی مورد انتظار:
    - `http_req_duration`: avg 120ms, p(95) 350ms
    - `http_req_failed`: 0.5%
    - Throughput: ~150 req/s در پیک

## پیشنهاد بعدی
- در صورت افزایش مشتری یا اضافه شدن عملیات سنگین، مرحلهٔ بعدی استفاده از cache لایه‌ای (Redis) یا queue برای عملیات طولانی است.
- برای مانیتورینگ بلندمدت می‌توان متریک‌های Prometheus + Grafana را نیز افزود.
