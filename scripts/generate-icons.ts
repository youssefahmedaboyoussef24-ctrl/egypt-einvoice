const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const BUILD_DIR = path.join(__dirname, '..', 'build');
const ICONS_DIR = path.join(BUILD_DIR, 'icons');

// تأكد من وجود مجلد الأيقونات
if (!fs.existsSync(ICONS_DIR)) {
    fs.mkdirSync(ICONS_DIR, { recursive: true });
}

// قراءة قالب الأيقونة
const svgIcon = fs.readFileSync(path.join(__dirname, '..', 'build', 'icons', 'icon-template.svg'), 'utf-8');

// حفظ ملف SVG
fs.writeFileSync(path.join(ICONS_DIR, 'icon.svg'), svgIcon);

// تعريف أحجام الأيقونات المطلوبة للمنصات المختلفة
const windowsSizes = [16, 24, 32, 48, 64, 96, 128, 256]; // لنظام Windows 
const macSizes = [16, 32, 64, 128, 256, 512, 1024]; // لنظام macOS
const linuxSizes = [16, 24, 32, 48, 64, 96, 128, 256, 512]; // لنظام Linux

// إنشاء المجلدات المطلوبة
const platformDirs = {
    win: path.join(ICONS_DIR, 'win'),
    mac: path.join(ICONS_DIR, 'mac'),
    linux: path.join(ICONS_DIR, 'linux')
};

// إنشاء المجلدات إذا لم تكن موجودة
Object.values(platformDirs).forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

async function generateIcons() {
    try {
        // إنشاء أيقونات Windows
        for (const size of windowsSizes) {
            await sharp(Buffer.from(svgIcon))
                .resize(size, size)
                .png()
                .toFile(path.join(platformDirs.win, `icon-${size}.png`));
        }

        // إنشاء أيقونات macOS
        for (const size of macSizes) {
            await sharp(Buffer.from(svgIcon))
                .resize(size, size)
                .png()
                .toFile(path.join(platformDirs.mac, `icon-${size}.png`));
        }

        // إنشاء أيقونات Linux
        for (const size of linuxSizes) {
            await sharp(Buffer.from(svgIcon))
                .resize(size, size)
                .png()
                .toFile(path.join(platformDirs.linux, `icon-${size}.png`));
        }

        // إنشاء أيقونة ICO لنظام Windows
        await sharp(Buffer.from(svgIcon))
            .resize(256, 256)
            .png()
            .toFile(path.join(ICONS_DIR, 'icon.png'));

        console.log('✅ تم إنشاء الأيقونات بنجاح!');

    } catch (error) {
        console.error('❌ حدث خطأ أثناء إنشاء الأيقونات:', error);
    }
}

generateIcons();