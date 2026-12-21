# idk plus — iOS app

متجر `idk plus` لتوقيع وتثبيت التطبيقات على iOS. مبني على مشروع KSign
(Feather fork، مرخّص GPL-3.0) بعد تعديلات شاملة لإزالة كل حقوق KSign وأفق
واستبدالها بهوية `idk plus`.

## الهوية

| العنصر | القيمة |
| --- | --- |
| اسم التطبيق | `idk plus` |
| Product / Bundle | `idkplus.app` / `com.idkplus.app` |
| URL scheme | `idkplus://` |
| Bundle ID للشهادات | `com.idkplus.cert` |
| API الأساسي | يُقرأ من `IDK_API_BASE` في الـ Info.plist (افتراضي `https://idk-plus.workers.dev`) |
| الحقوق | `idk plus | dev idk (@x_arw) | @xar_ipa` فقط |

## التعديلات على المشروع الأصلي

- حذف تبويبات **المكتبة** و**التنزيلات** و**الملفات** و**الشهادات** من
  `TabEnum.defaultTabs` (يبقى المتجر + الإعدادات فقط).
- إخفاء قسم السورسات من الشريط الجانبي ومنع نسخ روابط السورسات
  (`ExtendedTabbarView`, `SourceAppsView`, `SourcesCellView`).
- شاشة بداية مصممة (`SplashView` + `Launch Screen.storyboard` + `StoreLogo`
  imageset) — ليست صورة خام.
- قسم **التحقق من الاشتراك** داخل الإعدادات (`StoreVerificationView`) مرتبط
  بـ `/api/check` على الـ Worker.
- **شهادة تلقائية**: `FeatherApp._refreshStoreCertificate()` تجلب شهادة المتجر
  من `/api/certificate` وتستوردها عند أول تشغيل.
- إزالة روابط سورسات KSign المدمجة؛ المصدر المدمج الوحيد هو `repo.json` من
  الـ Worker.
- إزالة تنزيل شهادات SSL من `backloop.dev` (الخادم المحلي يقرأ الأصول من
  `deps/` يدويًا فقط).
- عرض أسماء التطبيقات الطويلة على سطرين (`FRIconCellView.titleLineLimit`).

## البناء محليًا (على Mac)

```bash
xcodebuild \
  -project Ksign.xcodeproj \
  -scheme Ksign \
  -configuration Release \
  -arch arm64 -sdk iphoneos \
  CODE_SIGNING_ALLOWED=NO
```

أو استخدم الـ workflow الجاهز `.github/workflows/build-ipa.yml` في جذر
المستودع — يبني `idk_plus.ipa` غير موقّع ويرفعه كـ artifact على
`sjadhnyn410-spec`.

## نقطة الربط مع الـ Worker

| المسار | الاستخدام |
| --- | --- |
| `GET /api/check?udid=…` | حالة الاشتراك (`active`) |
| `GET /api/certificate?udid=…` | شهادة المتجر التلقائية (p12 + provision) |
| `GET /repo.json` | سورس المتجر المدمج |
| `GET /udid.mobileconfig` | سحب UDID من المتصفح |
