# 🌟 نظام الفوترة الإلكترونية المصري

## 🎯 نظرة عامة
نظام متكامل للفوترة الإلكترونية يتوافق مع متطلبات مصلحة الضرائب المصرية (ETA). يدعم تعدد الشركات مع قواعد بيانات منفصلة لكل شركة.

## ⚙️ المتطلبات التقنية
- Node.js v14 أو أحدث
- PostgreSQL 12 أو أحدث
- Docker (اختياري)

## 🚀 بدء التشغيل

### التثبيت
```bash
# تثبيت التبعيات
npm install

# إنشاء ملف البيئة
cp .env.example .env

# تهيئة قاعدة البيانات
npm run prisma:generate
npm run prisma:migrate
```

### تشغيل التطبيق
```bash
# وضع التطوير
npm run dev

# وضع الإنتاج
npm run build
npm start
```

### تشغيل باستخدام Docker
```bash
docker-compose up -d
```

## 📚 الوثائق
- واجهة برمجة التطبيقات (API): http://localhost:5000/api-docs
- دليل المستخدم: /docs/user-guide.ar.md

## 🔑 الميزات الرئيسية
1. **إدارة المستخدمين**
   - تسجيل الدخول/الخروج
   - إدارة الصلاحيات

2. **إدارة الشركات**
   - إنشاء شركات جديدة
   - قاعدة بيانات مستقلة لكل شركة

3. **إدارة الفواتير**
   - إنشاء وتعديل الفواتير
   - إرسال إلى مصلحة الضرائب
   - متابعة حالة الفواتير

4. **الأرشفة**
   - تخزين المستندات
   - البحث والاسترجاع

5. **الوضع التجريبي**
   - 50 فاتورة مجانية
   - تفعيل النسخة الكاملة

## 🔧 الإعدادات
تعديل الإعدادات في ملف `.env`:
```env
# قاعدة البيانات
DATABASE_URL="postgresql://user:password@localhost:5432/einvoice"

# الخادم
PORT=5000
NODE_ENV=development

# المصادقة
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# الوضع التجريبي
TRIAL_LIMIT=50

# مصلحة الضرائب
ETA_API_URL=https://api.eta.gov.eg
ETA_CLIENT_ID=your-client-id
ETA_CLIENT_SECRET=your-client-secret
```

## 📝 واجهة برمجة التطبيقات (API)

### المصادقة
- POST `/api/auth/register` - تسجيل مستخدم جديد
- POST `/api/auth/login` - تسجيل الدخول
- GET `/api/auth/me` - بيانات المستخدم الحالي

### الشركات
- POST `/api/companies` - إنشاء شركة جديدة
- GET `/api/companies` - تفاصيل الشركة
- PUT `/api/companies` - تحديث بيانات الشركة

### الفواتير
- POST `/api/invoices` - إنشاء فاتورة جديدة
- GET `/api/invoices` - قائمة الفواتير
- GET `/api/invoices/:id` - تفاصيل فاتورة
- POST `/api/invoices/:id/submit` - إرسال للضرائب

### المستندات
- POST `/api/files/upload` - رفع مستند
- GET `/api/files/:id` - تحميل مستند
- GET `/api/files` - قائمة المستندات

## 🤝 المساهمة
نرحب بمساهماتكم! يرجى قراءة [دليل المساهمة](CONTRIBUTING.md).

## 📄 الترخيص
هذا المشروع مرخص تحت رخصة MIT.