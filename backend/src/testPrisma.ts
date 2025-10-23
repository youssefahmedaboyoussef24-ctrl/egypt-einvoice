import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // إضافة شركة جديدة
  const company = await prisma.company.create({
    data: {
      name: 'شركة الاختبار',
      taxNumber: '123456789',
      address: 'القاهرة',
      phone: '01000000000',
      // email removed, not in schema
    },
  });

  // إضافة حساب جديد مرتبط بالشركة
    await prisma.account.create({
      data: {
        name: 'الصندوق',
        type: 'Asset',
        balance: 10000,
        companyId: company.id,
      }
    });

  // قراءة جميع الحسابات
  const accounts = await prisma.account.findMany({
    where: { companyId: company.id },
  });
  console.log('الحسابات:', accounts);

  // إضافة منتج جديد
    await prisma.product.create({
      data: {
        name: 'منتج تجريبي',
        code: 'P001',
        unitPrice: 150,
        companyId: company.id,
      }
    });

  // قراءة جميع المنتجات
  const products = await prisma.product.findMany({
    where: { companyId: company.id },
  });
  console.log('المنتجات:', products);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
