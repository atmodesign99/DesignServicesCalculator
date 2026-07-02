# Graphic Pricing Calculator

یک وب‌اپ استاتیک برای محاسبه قیمت خدمات طراحی گرافیک بر پایه تعرفه، ضرایب پروژه، نرخ دلار و هزینه‌های مستقیم. این نسخه امکان انتخاب چند خدمت در یک پروژه را هم دارد.

## اجرا روی کامپیوتر

فایل `index.html` را در مرورگر باز کنید. نیازی به نصب، بک‌اند، دیتابیس یا وردپرس ندارد.

## ساختار فایل‌ها

```text
graphic-pricing-web/
├── index.html
├── style.css
├── app.js
├── data.js
└── .nojekyll
```

## انتشار روی GitHub Pages

1. یک repository جدید در GitHub بسازید.
2. فایل‌های پروژه را در ریشه repository آپلود کنید: `index.html`, `style.css`, `app.js`, `data.js`, `.nojekyll`, `README.md`.
3. از Settings → Pages، گزینه Deploy from branch را فعال کنید.
4. Branch را روی `main` و Folder را روی `/(root)` بگذارید.
5. بعد از چند دقیقه لینک سایت فعال می‌شود.

## نکته درباره ذخیره‌سازی

آرشیو قیمت‌ها با `localStorage` ذخیره می‌شود، یعنی فقط روی همان مرورگر و همان دستگاه می‌ماند. برای آرشیو آنلاین باید بعداً به Google Sheets یا یک دیتابیس متصل شود.

## فونت

در CSS از Vazirmatn از Google Fonts استفاده شده است. اگر اینترنت قطع باشد، مرورگر از فونت fallback استفاده می‌کند.
