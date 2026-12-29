# وب‌سایت یل

<div dir="rtl">

صفحه‌ها HTML و CSS ساده‌اند و فقط `api.html` ساخته می‌شود (`node scripts/build-api-docs.mjs`).

برای ساختن سایت در پوشهٔ `dist`، اول یک بار `npm ci` را در `frontend` اجرا کن و بعد:

</div>

```bash
SITE_ORIGIN=https://yal.example VITE_UPDATE_REPO=owner/repo CONTACT_EMAIL=me@example.com node website/build.mjs
```

<div dir="rtl">

- پوشهٔ `dist` را روی هر میزبان فایل ثابت بگذار. نسخهٔ نمایشی در `dist/demo` است.
- سربرگ و پابرگ مشترک در `scripts/site/ref-template.mjs` است. بعد از تغییرش `node scripts/site/apply-template.mjs` و `node scripts/build-api-docs.mjs` را اجرا کن.
- بعد از تغییر `styles.css` یا `site.js` عدد `?v=` را در همهٔ صفحه‌ها یکی بالا ببر.
- فونت سایت وزیرمتن است و از `fonts/Vazirmatn.woff2` بارگذاری می‌شود، نه از سایتی دیگر.
- صفحه‌های `docs.html` و `api.html` ساخته می‌شوند ولی از منو و پابرگ پیوندی به آن‌ها نیست.
- آیکن‌ها و `favicon.ico` با `node scripts/brand-assets.mjs` در `frontend` ساخته می‌شوند.
- `.well-known` تا وقتی یل برنامهٔ گوشی با شناسهٔ خودش ندارد خالی است.
- پوشهٔ `routines` در سایت منتشر نمی‌شود.

</div>
