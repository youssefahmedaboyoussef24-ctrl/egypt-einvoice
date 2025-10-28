# 💡 دليل استخدام التحسينات الجديدة

## 📋 جدول المحتويات
1. [Environment Variables](#environment-variables)
2. [Error Handling](#error-handling)
3. [Rate Limiting](#rate-limiting)
4. [Caching](#caching)
5. [Performance Monitoring](#performance-monitoring)
6. [Health Checks](#health-checks)
7. [TypeScript Best Practices](#typescript-best-practices)

---

## 1. Environment Variables

### إعداد المتغيرات
```bash
# نسخ ملف المثال
cp backend/.env.example backend/.env

# توليد JWT Secret آمن
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### الاستخدام في الكود
```typescript
import { env } from './config/env.validation';

// استخدام آمن مع Type Safety
const port = env.PORT; // number
const jwtSecret = env.JWT_SECRET; // string
```

---

## 2. Error Handling

### رمي الأخطاء بشكل صحيح
```typescript
import { ETAError, ValidationError, NotFoundError } from './errors/AppError';

// خطأ ETA
throw new ETAError(
  'Failed to submit document',
  'ETA_SUBMISSION_ERROR',
  500,
  originalError
);

// خطأ التحقق
throw new ValidationError(
  'Invalid data',
  'VALIDATION_ERROR',
  [{ field: 'email', message: 'Invalid email' }]
);

// خطأ عدم العثور
throw new NotFoundError('Invoice');
```

### استخدام asyncHandler
```typescript
import { asyncHandler } from './middlewares/errorHandler.v2';

// بدون asyncHandler (غير موصى به)
router.get('/invoices', async (req, res, next) => {
  try {
    const invoices = await getInvoices();
    res.json(invoices);
  } catch (error) {
    next(error);
  }
});

// مع asyncHandler (موصى به)
router.get('/invoices', asyncHandler(async (req, res) => {
  const invoices = await getInvoices();
  res.json(invoices);
}));
```

---

## 3. Rate Limiting

### تطبيق Rate Limiters
```typescript
import {
  globalRateLimiter,
  authRateLimiter,
  apiRateLimiter,
  etaSubmissionRateLimiter
} from './middlewares/rateLimiting';

// Rate Limiter عام
app.use(globalRateLimiter);

// Rate Limiter للمصادقة
router.post('/login', authRateLimiter, loginController);

// Rate Limiter لـ API
router.use('/api', apiRateLimiter);

// Rate Limiter لإرسال ETA
router.post('/eta/submit', etaSubmissionRateLimiter, submitController);
```

### تخصيص Rate Limiter
```typescript
import rateLimit from 'express-rate-limit';

const customRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 دقيقة
  max: 10, // 10 طلبات
  message: {
    error: 'Custom rate limit exceeded',
    code: 'CUSTOM_RATE_LIMIT'
  }
});
```

---

## 4. Caching

### الاستخدام الأساسي
```typescript
import CacheService from './services/cacheService';

const cache = CacheService.getInstance();

// تخزين وجلب
cache.set('user:123', userData, 600000); // 10 دقائق
const user = cache.get('user:123');

// التحقق من الوجود
if (cache.has('user:123')) {
  // ...
}

// حذف
cache.delete('user:123');

// حذف بنمط
cache.deleteByPattern(/^user:/);
```

### Get or Set Pattern
```typescript
const invoices = await cache.getOrSet(
  `invoices:company:${companyId}`,
  async () => {
    // هذه الدالة ستنفذ فقط إذا لم تكن البيانات في Cache
    return await prisma.invoice.findMany({
      where: { companyId }
    });
  },
  300000 // 5 دقائق
);
```

### استخدام Decorator
```typescript
import { Cacheable } from './services/cacheService';

class InvoiceService {
  @Cacheable(600000) // 10 دقائق
  async getInvoices(companyId: number) {
    return await prisma.invoice.findMany({
      where: { companyId }
    });
  }

  @Cacheable(
    300000,
    (companyId) => `invoices:${companyId}` // Custom key generator
  )
  async getInvoicesByCompany(companyId: number) {
    return await prisma.invoice.findMany({
      where: { companyId }
    });
  }
}
```

### إحصائيات Cache
```typescript
const stats = cache.getStats();
console.log(`Hit Rate: ${stats.hitRate.toFixed(2)}%`);
console.log(`Total Requests: ${stats.hits + stats.misses}`);
console.log(`Cache Size: ${stats.size}`);
```

---

## 5. Performance Monitoring

### تفعيل المراقبة
```typescript
import {
  performanceMonitor,
  startMetricsLogging,
  startMemoryMonitoring
} from './middlewares/performanceMonitor';

// إضافة Middleware
app.use(performanceMonitor);

// بدء التسجيل الدوري
startMetricsLogging(300000); // كل 5 دقائق
startMemoryMonitoring(60000); // كل دقيقة
```

### الحصول على المقاييس
```typescript
import { getMetrics, getMetricsReport } from './middlewares/performanceMonitor';

// مقاييس JSON
const metrics = getMetrics();
console.log(metrics);

// تقرير نصي
console.log(getMetricsReport());
```

### إنشاء Endpoint للمقاييس
```typescript
router.get('/metrics', (req, res) => {
  const metrics = getMetrics();
  res.json(metrics);
});
```

---

## 6. Health Checks

### الاستخدام
```typescript
import healthRoutes from './routes/healthRoutes';

app.use('/health', healthRoutes);
```

### Endpoints المتاحة
```bash
# فحص شامل
GET /health

# فحص الحياة (للـ Kubernetes)
GET /health/live

# فحص الجاهزية (للـ Load Balancers)
GET /health/ready
```

### استجابة مثال
```json
{
  "status": "healthy",
  "timestamp": 1698590400000,
  "uptime": 3600,
  "checks": {
    "database": {
      "status": "OK",
      "responseTime": 15
    },
    "eta": {
      "status": "OK",
      "responseTime": 250
    },
    "memory": {
      "status": "OK",
      "details": {
        "heapUsedMB": 45,
        "heapUsedPercentage": 65
      }
    }
  }
}
```

---

## 7. TypeScript Best Practices

### استخدام Types المحددة
```typescript
// ❌ سيء
async function submitDocument(document: any): Promise<any> {
  // ...
}

// ✅ جيد
import { ETADocument, DocumentSubmissionResponse } from './types/eta.types';

async function submitDocument(
  document: ETADocument
): Promise<DocumentSubmissionResponse> {
  // ...
}
```

### معالجة Null/Undefined
```typescript
// مع strict mode
function processInvoice(invoice: Invoice | null) {
  // ❌ سيء - سيظهر خطأ TypeScript
  console.log(invoice.id);

  // ✅ جيد
  if (invoice) {
    console.log(invoice.id);
  }

  // أو
  console.log(invoice?.id);
}
```

### Optional Chaining
```typescript
// ❌ سيء
const city = user && user.address && user.address.city;

// ✅ جيد
const city = user?.address?.city;
```

### Nullish Coalescing
```typescript
// ❌ سيء (0 و '' سيُعاملان كـ falsy)
const count = invoice.count || 10;

// ✅ جيد (فقط null و undefined)
const count = invoice.count ?? 10;
```

---

## 🎯 نصائح عامة

### 1. التسجيل (Logging)
```typescript
import logger from './config/logger';

// ✅ استخدم مستويات مناسبة
logger.error('Critical error', { error, context });
logger.warn('Warning message', { details });
logger.info('Info message', { data });
logger.debug('Debug info', { verbose });
```

### 2. Validation
```typescript
import { ValidationService } from './services/validationService';

const validator = ValidationService.getInstance();
const { isValid, errors } = validator.validate(data, 'invoice');

if (!isValid) {
  throw new ValidationError('Validation failed', 'VALIDATION_ERROR', errors);
}
```

### 3. Database Queries
```typescript
// ✅ استخدم select لتقليل البيانات المسترجعة
const invoices = await prisma.invoice.findMany({
  select: {
    id: true,
    invoiceNumber: true,
    totalAmount: true,
  },
  where: { companyId },
  take: 10,
});

// ✅ استخدم indexes
const invoice = await prisma.invoice.findUnique({
  where: { internalId }, // indexed field
});
```

### 4. Async Operations
```typescript
// ✅ استخدم Promise.all للعمليات المتوازية
const [invoices, customers, products] = await Promise.all([
  getInvoices(),
  getCustomers(),
  getProducts(),
]);

// ✅ معالجة الأخطاء
try {
  const result = await riskyOperation();
} catch (error) {
  logger.error('Operation failed', { error });
  throw new AppError('Operation failed', 500);
}
```

---

## 📚 موارد إضافية

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Express Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

تم إنشاؤه بواسطة Claude 💙
