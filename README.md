# idk plus

متجر توقيع وتثبيت تطبيقات iOS متكامل:

- **Cloudflare Worker + KV** (`worker/`) — واجهة المتجر Dark Glass RTL، لوحة
  إدارة مخفية، سحب UDID، فحص الاشتراكات، شهادة تلقائية، وسورس AltStore.
- **تطبيق iOS** (`ios/`) — تطبيق `idk plus` مبني على KSign بعد تعديلات شاملة.
- **GitHub Actions** (`.github/workflows/build-ipa.yml`) — يبني `idk_plus.ipa`
  تلقائيًا على `sjadhnyn410-spec`.

## الهوية

| العنصر | القيمة |
| --- | --- |
| اسم المتجر | `idk plus` |
| الشعار | `https://i.postimg.cc/ZK45qXtF/5EFE5939-F8E2-4690-9D55-42D56960DA8B.png` |
| بانر التطبيقات الافتراضي | `https://i.postimg.cc/jqGkQrdD/C9C8D46A-3CDD-4E4D-8169-21A60D49875C.jpg` |
| الحقوق | `idk plus \| المطور: dev idk (@x_arw) \| القناة: @xar_ipa` |
| Bundle ID | `com.idkplus.app` |
| KV namespace | `SUBSCRIBERS` |

## نشر الـ Worker

```bash
cd worker
export CLOUDFLARE_API_TOKEN=...   # توكن بصلاحية Workers + KV
export ADMIN_KEY=...              # مفتاح لوحة الإدارة
./scripts/deploy.sh
```

السكربت ينشئ namespace اسمه `SUBSCRIBERS` بالضبط، يحقن معرّفه في
`wrangler.toml`، يرفع `ADMIN_KEY` كسرّ، ثم ينشر.

## مسارات الـ Worker

| المسار | الوصف |
| --- | --- |
| `GET /` | واجهة المتجر + زر "إدارة" لفتح اللوحة المخفية |
| `GET /udid.mobileconfig` | ملف تعريف يسحب UDID ونوع الجهاز ثم يرسله إلى `/callback` |
| `POST /callback` | استقبال UDID (XML plist / JSON / query) |
| `GET /api/check?udid=…` | حالة الاشتراك: `{ok, udid, active, known, …}` |
| `GET /api/status?udid=…` | نفس العقد للفحص التلقائي من الموقع |
| `GET /api/apps` | كتالوج التطبيقات |
| `GET /api/certificate?udid=…` | الشهادة التلقائية للمشترك الفعّال (p12 + provision) |
| `GET /api/admin/users` | عرض المشتركين (Bearer `ADMIN_KEY`) |
| `POST /api/admin/users` | إضافة / تفعيل (`action:"enable"`) / تعطيل (`action:"disable"`) |
| `DELETE /api/admin/users` | حذف مشترك |
| `GET /repo.json` | سورس AltStore للمتجر |

## تطبيق iOS

كل التفاصيل في `ios/README.md`. الخلاصة: تبويبان فقط (المتجر + الإعدادات)،
قسم تحقق مرتبط بـ `/api/check`، شهادة تلقائية من `/api/certificate`، شاشة
بداية مصممة بشعار المتجر، وإزالة كاملة لحقوق KSign وأفق وروابط السورسات.

## البناء

الـ workflow يعمل تلقائيًا عند تعديل `ios/**` أو يدويًا من تبويب Actions:
يبني `idk_plus.ipa` غير موقّع ويرفعه كـ artifact، بعد تنزيل شعار المتجر الحقيقي
ووضعه في شاشة البداية.

## الاختبارات

```bash
cd worker && npm test   # 14 اختبار لعقد الـ API على KV وهمي
```

## الترخيص

مشروع iOS مبني على KSign / Feather المرخّصَين GPL-3.0 — انظر `ios/LICENSE`.
