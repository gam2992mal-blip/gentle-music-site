# نشر GENTLE MUSIC DOWNLOAD على Firebase Hosting

مجلد **`download-web/`** هو موقع التحميل الرسمي المستقل لتطبيق **GENTLE MUSIC – جنتل ميوزك** (مربوط مباشرةً بقسم **«إدارة إصدار التطبيق»** داخل لوحة الأدمن، بدون تسجيل دخول للزوار، وبدون أي روابط وهمية).

## خطوات النشر برابط ثابت منفصل عن لوحة الأدمن

1. أنشئ موقعين للاستضافة من **Firebase Console ← Hosting ← Add another site** (مثلاً: `gentle-music-download` و`gentle-music-admin`).
2. اربط الأهداف محليًا من جذر المشروع:
   ```bash
   firebase target:apply hosting download gentle-music-download --project gen-lang-client-0023277448
   firebase target:apply hosting admin gentle-music-admin --project gen-lang-client-0023277448
   ```
3. انشر موقع التحميل:
   ```bash
   firebase deploy --only hosting:download --project gen-lang-client-0023277448
   ```
4. انشر لوحة الأدمن عند الحاجة:
   ```bash
   firebase deploy --only hosting:admin --project gen-lang-client-0023277448
   ```
5. من **Firebase Console ← Storage** فعّل **Firebase Storage** لقسم رفع ملفات APK والصور من لوحة الأدمن (مع قصر الكتابة `write` على المدير الرئيسي والسماح بالقراءة العامة لمجلدي `releases/` و`release_screenshots/` فقط).

عند نشر أي إصدار جديد من لوحة الأدمن (**إدارة إصدار التطبيق ← نشر الإصدار على موقع التحميل**)، يتحدث زر **«تنزيل APK»** والإصدار والحجم وتاريخ التحديث والصور تلقائيًا على **نفس الرابط الثابت**!
