# معمل قانون مور | Moore’s Law Lab

![شاشة فعلية للمعمل / Actual lab screenshot](docs/preview-ar.png)

## العربية

محاكاة مرافقة لدرس 1-1، الوحدة الأولى، الترم الأول من مادة ICT للبكالوريا. قارن أعداد الترانزستورات على مقياس لوغاريتمي وآخر خطي، واحسب نتائج التضاعف وجرّب تمارين بتغذية راجعة فورية.

1. نزّل `Moore-Law-Lab.html` وافتحه في متصفح حديث. لا يحتاج تثبيتًا أو إنترنت؛ روابط المراجع فقط تحتاج اتصالًا.
2. غيّر لغة الجلسة من أعلى الصفحة. غيّر «اللغة الافتراضية» في أسفل الصفحة لحفظها لنفس الملف والمتصفح، إذا سمح المتصفح بتخزين الإعداد.
3. عدّل `src` ثم شغّل `python build.py` (Python 3.10+) لإعادة إنشاء ملف HTML الواحد. لا توجد حزم إضافية.

الكود مشروح بتعليقات عربية داخل الملفات، مع [دليل الكود بالعربي](docs/CODE-GUIDE.ar.md).

الخط المتقطع توقّع، وليس سجلًا تاريخيًا. التفاصيل والأعداد المنشورة في [المصادر](docs/SOURCES.md).

## English

An offline companion for Baccalaureate ICT, Term 1, Unit 1, Lesson 1-1. Compare linear and base-2 log scales, use the doubling calculator, and practise with feedback and worked answers.

1. Download and open `Moore-Law-Lab.html` in a modern browser. Only the source links require internet access.
2. Change the current language at the top. The Default language setting at the bottom saves a preference for that browser and local file when the browser allows it.
3. Edit `src` and run `python build.py` (Python 3.10+) to rebuild the single HTML. No third-party packages are required.

The source includes inline Arabic comments and a [section-by-section English code guide](docs/CODE-GUIDE.en.md).

The dashed line is a model projection, not a historical record. See the [source ledger](docs/SOURCES.md).

**Era comparison / مقارنة الفترات:** Compare three sample fits and toggle whether to include multi-die packages. / قارن تقديرات ثلاث فترات، وجرّب إضافة أو استبعاد الحزم متعددة القوالب.

### Browser checks / اختبار المتصفح

Optional developer check: `python tests/browser_test.py` uses local Google Chrome and the `websocket-client` Python package to check the generated output offline. The lab and build do not need this package.

---

## التشغيل على لينكس · Running on Linux

```bash
./run.sh        # يقدّم الملف على http://localhost:8000 ويطبع الرابط
```
أو افتح `Moore-Law-Lab.html` بالنقر المزدوج: نفس الملف يعمل بدون سيرفر وبدون إنترنت.
الخطوات على ويندوز فوق زي ما هي؛ لينكس محتاج بس `python3` (موجود في أي توزيعة).

![تشغيل المعمل على لينكس · the lab running on Linux](screenshot-linux.png)

### ما تم التحقق منه · What was verified

- بُني الملف واتفتح في Chrome (headless) على لينكس في ٢٧ ديسمبر ٢٠٢٦: الصفحة اترسمت، ومفيش أخطاء JavaScript في الـ console.
- `run.sh` اتجرّب على لينكس وقدّم الصفحة برد 200.
- الصورة أعلاه لقطة من التشغيل الفعلي، مش رسم توضيحي.
- لم يُجرَّب على ويندوز في الجولة دي؛ خطوات ويندوز فوق متوثّقة من قبل.

Verified on Linux on 27 December 2026: the file was built and opened in headless Chrome with no JavaScript
console errors, `run.sh` served the page over HTTP (200), and the screenshot above comes from that run. It was
not re-tested on Windows in this pass; the Windows steps above are the earlier documented ones.
