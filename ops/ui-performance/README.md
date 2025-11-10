# راهنمای سنجش عملکرد رابط کاربری

## Lighthouse (Chrome)
1. صفحات زیر را باز کن: پنل پروتوتایپ (`frontend-prototype/index.html`) و API پایه (برای در آینده PWA واقعی).
2. در DevTools تب Lighthouse، گزینه‌های Performance و Best Practices را انتخاب کن و گزارش بگیر.
3. اگر پروژه React/Vue ساخته شد، برای هر مسیر اصلی (لیست منو، فرم ایجاد) گزارش جداگانه تهیه کن.

## Web Vitals
- پس از تکمیل PWA، می‌توان از بسته‌ی `web-vitals` استفاده کرد تا CLS/LCP/FID را به Sentry یا کنسول گزارش دهد.
- در محیط staging، آمار Web Vitals را با نمونه‌های کاربر واقعی مقایسه کن.

## ابزارهای تکمیلی
- برای بررسی FPS و smooth بودن انیمیشن‌ها، در DevTools تب Performance ضبط بگیر و نمودار فریم‌ها را تحلیل کن.
- اگر رابط مستقل React ساخته شد، از React Profiler برای بررسی زمان رندر استفاده کن.
- در صورت وجود انیمیشن‌های سنگین، کتابخانه‌هایی مانند `framer-motion` یا `GSAP` را با lazy loading و memoization ترکیب کن.

## خروجی قابل ارائه به کارفرما
- دو گزارش Lighthouse (یکی برای داشبورد، یکی برای صفحه منو مشتری) را به صورت PDF یا JSON ذخیره کن.
- نتایج Web Vitals و تحلیل FPS را در یک فرم خلاصه (مثلاً Google Doc یا Notion) بنویس تا در جلسه ارائه شود.
