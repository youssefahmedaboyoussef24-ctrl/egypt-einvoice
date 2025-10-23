# 🏁 1️⃣ إنشاء مجلد backend والدخول إليه
mkdir backend && cd backend

# ⚙️ 2️⃣ تهيئة مشروع Node + TypeScript + Express
npm init -y
npm install express typescript ts-node-dev prisma @prisma/client bcrypt jsonwebtoken helmet cors dotenv zod multer morgan winston axios
npm install -D nodemon @types/node @types/express @types/jsonwebtoken @types/cors @types/bcrypt

# 🧠 3️⃣ تهيئة TypeScript
npx tsc --init

# ✨ 4️⃣ تهيئة Prisma (ORM)
npx prisma init

# 📁 5️⃣ إنشاء الهيكل العام للمجلدات
mkdir src src/config src/middlewares src/routes src/controllers src/services src/utils
echo "console.log('Server Running ✅');" > src/server.ts

# 🔐 6️⃣ إنشاء ملف البيئة الافتراضي
echo "DATABASE_URL=postgresql://user:password@localhost:5432/egypt_einvoice
JWT_SECRET=YourSuperSecretKey
PORT=5000
TRIAL_LIMIT=5" > .env

# 🧱 7️⃣ إعداد Prisma Schema
cat > prisma/schema.prisma << 'EOF'
generator client {
  provider = "prisma-client-js"
}
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  username  String   @unique
  password  String
  role      String
  createdAt DateTime @default(now())
}
EOF

# 🧩 8️⃣ إنشاء سكريبتات التشغيل في package.json
npx npm-add-script -k "dev" -v "ts-node-dev --respawn --transpile-only src/server.ts"
npx npm-add-script -k "build" -v "tsc"
npx npm-add-script -k "start" -v "node dist/server.js"

# 🧰 9️⃣ بناء قاعدة البيانات
npx prisma migrate dev --name init

# 🚀 🔟 تشغيل الخادم في وضع التطوير
npm run dev

# 🐳 إنشاء Dockerfile
cat > Dockerfile << 'EOF'
# ================================
# 🏗️ إعداد بيئة التشغيل الأساسية
# ================================
FROM node:20-alpine AS base

# تعيين مسار العمل
WORKDIR /app

# نسخ ملفات المشروع
COPY package*.json ./

# تثبيت التبعيات
RUN npm install

# نسخ باقي الملفات
COPY . .

# بناء الكود TypeScript
RUN npm run build

# ================================
# 🚀 مرحلة التشغيل
# ================================
FROM node:20-alpine AS runner

WORKDIR /app

# نسخ ملفات المشروع من المرحلة السابقة
COPY --from=base /app ./

# تعيين المنفذ
EXPOSE 5000

# متغير البيئة الافتراضي
ENV NODE_ENV=production

# تشغيل الخادم
CMD ["npm", "run", "start"]
EOF
