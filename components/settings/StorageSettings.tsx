import React, { useState, useEffect, useCallback } from 'react';
import { SecureLocalStorageService } from '../backend/src/services/storage/SecureLocalStorageService';
import { Button } from './Button';
import { Input } from './Input';

interface StorageSettingsProps {
  storageService: SecureLocalStorageService;
}

interface StorageHealth {
  status: 'healthy' | 'warning' | 'error';
  details: {
    totalFiles: number;
    expiredFiles: number;
    corruptedFiles: number;
    spaceUsed: number;
  };
}

export const StorageSettings: React.FC<StorageSettingsProps> = ({
  storageService,
}) => {
  const [health, setHealth] = useState<StorageHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [defaultExpiryDays, setDefaultExpiryDays] = useState('30');
  const [defaultEncryptionLevel, setDefaultEncryptionLevel] = useState<'high' | 'medium'>('medium');

  const checkHealth = useCallback(async () => {
    try {
      setLoading(true);
      const status = await storageService.checkStorageHealth();
      setHealth(status);
    } catch (error) {
      console.error('فشل في فحص حالة التخزين:', error);
    } finally {
      setLoading(false);
    }
  }, [storageService]);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 300000); // تحديث كل 5 دقائق
    return () => clearInterval(interval);
  }, [checkHealth]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} بايت`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} كيلوبايت`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} ميجابايت`;
  };

  const getStatusColor = (status: 'healthy' | 'warning' | 'error') => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 dark:text-green-400';
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'error':
        return 'text-red-600 dark:text-red-400';
      default:
        return '';
    }
  };

  const getStatusText = (status: 'healthy' | 'warning' | 'error') => {
    switch (status) {
      case 'healthy':
        return 'صحي';
      case 'warning':
        return 'تحذير';
      case 'error':
        return 'خطأ';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6 p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
        إعدادات التخزين المحلي
      </h2>

      {/* إعدادات التخزين */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          إعدادات افتراضية
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              مدة الصلاحية الافتراضية (بالأيام)
            </label>
            <Input
              type="number"
              min="1"
              value={defaultExpiryDays}
              onChange={(e) => setDefaultExpiryDays(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              مستوى التشفير الافتراضي
            </label>
            <select
              value={defaultEncryptionLevel}
              onChange={(e) => setDefaultEncryptionLevel(e.target.value as 'high' | 'medium')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="high">عالي (AES-256-GCM)</option>
              <option value="medium">متوسط (AES-256-CBC)</option>
            </select>
          </div>
        </div>
      </div>

      {/* حالة التخزين */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            حالة التخزين
          </h3>
          <Button
            onClick={checkHealth}
            disabled={loading}
            variant="secondary"
            size="sm"
          >
            تحديث
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          </div>
        ) : health ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  الحالة
                </span>
                <span className={`font-medium ${getStatusColor(health.status)}`}>
                  {getStatusText(health.status)}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  المساحة المستخدمة
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {formatSize(health.details.spaceUsed)}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  إجمالي الملفات
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {health.details.totalFiles}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  الملفات منتهية الصلاحية
                </span>
                <span className="font-medium text-yellow-600 dark:text-yellow-400">
                  {health.details.expiredFiles}
                </span>
              </div>
            </div>

            {health.details.corruptedFiles > 0 && (
              <div className="bg-red-50 dark:bg-red-900/50 p-4 rounded-lg col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-red-600 dark:text-red-400">
                    ملفات تالفة
                  </span>
                  <span className="font-medium text-red-600 dark:text-red-400">
                    {health.details.corruptedFiles}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            لا يمكن تحميل حالة التخزين
          </div>
        )}
      </div>

      {/* أزرار الإجراءات */}
      <div className="flex flex-wrap gap-4 justify-end">
        <Button
          variant="secondary"
          onClick={() => {
            // تنظيف الملفات منتهية الصلاحية
          }}
        >
          تنظيف الملفات منتهية الصلاحية
        </Button>

        <Button
          variant="danger"
          onClick={() => {
            // إعادة تعيين جميع إعدادات التخزين
          }}
        >
          إعادة تعيين الإعدادات
        </Button>
      </div>
    </div>
  );
};