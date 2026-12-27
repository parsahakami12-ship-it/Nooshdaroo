# سامانه ثبت‌نام و مدیریت دوره «نوشدارو قبل مرگ سهراب» (نسخه نهایی ویراست‌شده)

سامانه سبک، رایگان و بدون سرور (**HTML/CSS/JS + Google Apps Script + Google Sheets + Drive + Gmail**) با هویت بصری طوسی روشن، مشکی زغالی و نارنجی، تصویر اختصاصی سه‌بعدی، آزمایشگاه زنده مشتق و انتگرال و نشان رسمی مجموعه پیشران.

## ۱. آزمایش سریع روی سیستم شخصی (حالت پیش‌نمایش محلی)
1. فایل فشرده را استخراج کنید.
2. `docs/index.html` را در مرورگر باز کنید تا صفحه اصلی، آزمایشگاه تعاملی، درگاه ثبت‌نام/پیگیری و دیدگاه‌ها را بررسی کنید.
3. `docs/admin/index.html` را باز کنید و با رمز پیش‌فرض **`admin1234`** وارد پنل مدیریت شوید.

## ۲. اتصال به Google Sheets، Drive و ارسال خودکار ایمیل
1. در [Google Sheets](https://sheets.new) یک کاربرگ جدید بسازید و از منوی **Extensions → Apps Script** کد فایل `apps-script/Code.gs` را جایگذاری کنید.
2. در خط ۷ فایل `Code.gs`، مقدار `ADMIN_PASSWORD` را به رمز دلخواه خود تغییر دهید.
3. روی **Deploy → New deployment → Web app** بزنید (`Execute as: Me` و `Who has access: Anyone`).
4. مجوزهای دسترسی به Google Sheets، Drive و Gmail را تأیید کنید.
5. نشانی Web App تولیدشده را در `docs/js/config.js` در مقابل `API_URL` قرار دهید.

## ۳. انتشار رایگان روی GitHub Pages
پروژه را در یک مخزن GitHub قرار دهید و از **Settings → Pages** شاخه `main` و پوشه `/docs` را انتخاب کنید.
- صفحه اصلی: `https://<username>.github.io/<repo>/`
- پنل مدیریت: `https://<username>.github.io/<repo>/admin/`
