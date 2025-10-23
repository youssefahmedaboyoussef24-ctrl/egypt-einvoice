# ==============================================
# 🔧 Node.js & NPM Environment Setup Script
# إعداد بيئة عمل Node.js و NPM لمشروعك
# ==============================================

Write-Host "🚀 بدء إعداد بيئة العمل..." -ForegroundColor Cyan

# الخطوة 1: السماح بتشغيل سكربتات PowerShell المحلية
Write-Host "🪄 تعديل إعدادات التنفيذ..." -ForegroundColor Yellow
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force

# الخطوة 2: ضبط Registry الرسمي لـ npm
Write-Host "🌐 ضبط Registry الرسمي لـ npm..." -ForegroundColor Yellow
npm config set registry https://registry.npmjs.org/

# الخطوة 3: تنظيف كاش npm
Write-Host "🧹 تنظيف كاش npm..." -ForegroundColor Yellow
npm cache clean --force

# الخطوة 4: الانتقال إلى مجلد المشروع (عدّل المسار لو مختلف)
$projectPath = "D:\egyptian-einvoice\frontend"
Write-Host "📂 الانتقال إلى مجلد المشروع: $projectPath" -ForegroundColor Yellow
Set-Location $projectPath

# الخطوة 5: تثبيت الحزم المطلوبة
Write-Host "📦 تثبيت الحزم الضرورية (قد يستغرق بضع دقائق)..." -ForegroundColor Yellow
npm install concurrently electron electron-is-dev electron-builder --save-dev

# الخطوة 6: تحديث باقي الحزم داخل المشروع
Write-Host "🔁 تحديث باقي الحزم..." -ForegroundColor Yellow
npm install

Write-Host "✅ تم إعداد بيئة العمل بنجاح!" -ForegroundColor Green
Write-Host "يمكنك الآن تشغيل المشروع بالأمر: npm start أو npm run electron-dev"
