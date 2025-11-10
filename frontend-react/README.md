# Cafe Menu Frontend (React + Vite)

این ماژول، نسخهٔ PWA منوی «۴۰ کافه» را با React، Vite و TailwindCSS پیاده‌سازی می‌کند و مستقیماً به بک‌اند Django متصل است.

## پیش‌نیازها
- Node.js 20 یا جدیدتر (همراه npm)
- بک‌اند در حال اجرا روی `http://localhost:8000`
- دسترسی به ترمینالی که بتواند فرانت‌اند و بک‌اند را هم‌زمان اجرا کند

## نصب وابستگی‌ها
```bash
npm install
```

## پیکربندی محیطی
یک فایل `.env.local` در ریشهٔ پروژه ایجاد کن (در صورت موجود نبودن) و آدرس API را مشخص کن:
```bash
VITE_API_BASE=http://localhost:8000/api
```
در صورت استقرار روی محیط دیگر، همین مقدار را با دامنهٔ جدید به‌روزرسانی کن.

## اجرای توسعه‌ای
```bash
npm run dev -- --host
```
یا برای پورت تصادفی و محدود به لوپ‌بک:
```bash
../scripts/dev_frontend.sh
```
سپس در مرورگر به آدرس نمایش داده‌شده برو (در حالت توسعه آدرس ریشه مانند `http://192.168.1.110:5180/` کار می‌کند). در build نهایی که در جنگو سرو می‌شود، مسیر `/static/frontend/` ارائه خواهد شد. از طریق `localStorage.setItem("cafe_menu_base", "http://localhost:8000/api")` (در صورت نیاز) می‌توانی آدرس API را در لحظه تغییر دهی.

## ساخت نسخهٔ تولیدی
```bash
npm run build
```
خروجی در پوشهٔ `dist/` قرار می‌گیرد. برای سرو توسط Django:
1. محتوای `dist/` را به `cafe_backend/static/frontend/` کپی کن.
2. دستور `python manage.py collectstatic --noinput` را در ریشهٔ پروژه اجرا کن.
3. اکنون مسیرهای `/frontend/` و `/frontend/index.html` در بک‌اند فایل نهایی را تحویل می‌دهند.

## پیش‌نمایش نسخهٔ تولیدی
```bash
npm run preview -- --host
```
خروجی روی پورت `4173` دردسترس است و برای تست عملکرد استفاده می‌شود.

## تست عملکرد و دسترسی (Lighthouse)
```bash
npx lighthouse http://localhost:4173 \
  --quiet \
  --chrome-flags="--headless --no-sandbox" \
  --preset=desktop \
  --output=json \
  --output-path=../ops/ui-performance/lighthouse-report.json
```
در آخرین اجرای مجدد، امتیازات زیر ثبت شده است: Performance `100`، Accessibility `100`، Best Practices `96`، SEO `100`.

## نکات دسترسی و UX
- نسبت کنتراست متون روی تمام پس‌زمینه‌ها به‌روزرسانی شده است.
- فرم QR دارای برچسب قابل اعلام و پیام‌های خطای `aria-live` است.
- فایل‌های `manifest.webmanifest` و `robots.txt` در پوشهٔ `public/` موجودند و در ساخت تولیدی لحاظ می‌شوند.


## اتصال به بک‌اند
- پس از اجرای `../scripts/dev_backend.sh`، اسکریپت پورت بک‌اند را در خروجی چاپ می‌کند (مثلاً `http://127.0.0.1:38241/`).
- مقدار `VITE_API_BASE` را در `.env.local` روی همان آدرس به‌علاوهٔ `/api` قرار بده، نمونه: `VITE_API_BASE=http://127.0.0.1:38241/api`.
- اگر هر بار پورت تغییر می‌کند، کافی است فایل `.env.local` را به‌روز کنی یا در DevTools بنویسی `localStorage.setItem("cafe_menu_base", "http://127.0.0.1:38241/api")`.

## ساختار فولدرها
- `src/` کامپوننت‌های React، استایل‌ها و پیکربندی axios را نگه می‌دارد.
- `public/` شامل فایل‌های ساکن (مانند `robots.txt`) است که عیناً در خروجی کپی می‌شوند.
- `ops/ui-performance/` گزارش‌های Lighthouse و راهنمای تست عملکرد قرار دارد.

## استقرار در CI/CD
جریان GitHub Actions پروژه‌ی اصلی پس از اجرای تست‌های Django، ‌`npm run build` و `collectstatic` را در کانتینر Docker اجرا می‌کند. برای استقرار، پوشهٔ `staticfiles/` ایجادشده باید در ایمیج تولیدی قرار گیرد تا سرو صحیح فایل‌های فرانت‌اند تضمین شود.

## راهنمای دسترسی موبایل
- برای اجرای سرورها روی آی‌پی قابل دسترس در شبکه، استفاده کنید: `python manage.py runserver 0.0.0.0:8030` و `npm run dev -- --host 0.0.0.0 --port 5180`.
- فایل `.env.local` باید مقدار `VITE_API_BASE` را برابر آی‌پی میزبان قرار دهد (مثلاً `http://192.168.1.110:8030/api`).
- در صورت نیاز، یک بار در مرورگر (DevTools) بنویسید `localStorage.setItem("cafe_menu_base", "http://192.168.1.110:8030/api")` و صفحه را رفرش کنید.
- مسیر ورود مشتری: `http://192.168.1.110:5180/`. برای آزمون QR نیز می‌توان از `http://192.168.1.110:8030/api/qr/menu/?url=http://192.168.1.110:5180/` استفاده کرد.

## جمع‌بندی نهایی
- اجرای dev بر روی شبکه محلی (0.0.0.0) با پورت‌های 8030 و 5180 انجام شده و `.env.local` روی API درست تنظیم شده است.
- `App.tsx` آدرس API را تشخیص داده و در `localStorage` ذخیره می‌کند؛ QR Code با آدرس فرانت‌اند کار می‌کند.
- README (بک‌اند و فرانت‌اند) توضیحات کامل دارد تا تیم بتواند موبایل و QR را به‌درستی راه‌اندازی کند.

## تست‌ها
- `npx eslint "src/**/*.{ts,tsx}"`
- `npm run build`
- تست دستی curl برای QR و فرانت‌اند

## گام بعدی
- در محیط production مقدار `primary_menu_url` را با توکن ادمین تنظیم کنید.
- روی سیستمی با Docker، `docker compose up --build -d` و بررسی `check --deploy` + QR را انجام دهید.
