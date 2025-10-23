import React, { useState, useEffect } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';

interface SecurityPreferences {
  sessionTimeout: number;
  maxLoginAttempts: number;
  passwordExpiryDays: number;
  requireTwoFactor: boolean;
  autoLockScreen: boolean;
  lockScreenTimeout: number;
  allowMultipleSessions: boolean;
  rememberDevices: boolean;
  deviceTrustDuration: number;
  notifyOnNewLogin: boolean;
  notifyOnPasswordChange: boolean;
  enforceStrongPasswords: boolean;
  minimumPasswordLength: number;
  passwordRequirements: {
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  };
}

interface GeneralSettingsProps {
  onSave: (settings: SecurityPreferences) => Promise<void>;
  initialSettings?: SecurityPreferences;
}

export const GeneralSettings: React.FC<GeneralSettingsProps> = ({
  onSave,
  initialSettings
}) => {
  const [settings, setSettings] = useState<SecurityPreferences>({
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordExpiryDays: 90,
    requireTwoFactor: true,
    autoLockScreen: true,
    lockScreenTimeout: 5,
    allowMultipleSessions: true,
    rememberDevices: true,
    deviceTrustDuration: 30,
    notifyOnNewLogin: true,
    notifyOnPasswordChange: true,
    enforceStrongPasswords: true,
    minimumPasswordLength: 12,
    passwordRequirements: {
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true
    }
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    }
  }, [initialSettings]);

  const handleSave = async () => {
    try {
      setLoading(true);
      await onSave(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('فشل في حفظ الإعدادات:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
        الإعدادات العامة
      </h2>

      {/* إعدادات الجلسة */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          إعدادات الجلسة
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              مدة انتهاء الجلسة (دقائق)
            </label>
            <Input
              type="number"
              value={settings.sessionTimeout}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  sessionTimeout: parseInt(e.target.value)
                })
              }
              className="mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              الحد الأقصى لمحاولات تسجيل الدخول
            </label>
            <Input
              type="number"
              value={settings.maxLoginAttempts}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maxLoginAttempts: parseInt(e.target.value)
                })
              }
              className="mt-1"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.allowMultipleSessions}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  allowMultipleSessions: e.target.checked
                })
              }
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
              السماح بجلسات متعددة
            </span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.autoLockScreen}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  autoLockScreen: e.target.checked
                })
              }
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
              قفل الشاشة تلقائياً عند عدم النشاط
            </span>
          </label>
        </div>
      </div>

      {/* إعدادات المصادقة */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          إعدادات المصادقة
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              مدة صلاحية كلمة المرور (أيام)
            </label>
            <Input
              type="number"
              value={settings.passwordExpiryDays}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  passwordExpiryDays: parseInt(e.target.value)
                })
              }
              className="mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              الحد الأدنى لطول كلمة المرور
            </label>
            <Input
              type="number"
              value={settings.minimumPasswordLength}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  minimumPasswordLength: parseInt(e.target.value)
                })
              }
              className="mt-1"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.requireTwoFactor}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  requireTwoFactor: e.target.checked
                })
              }
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
              إجبار المصادقة الثنائية للحسابات الحساسة
            </span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.enforceStrongPasswords}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  enforceStrongPasswords: e.target.checked
                })
              }
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
              فرض كلمات مرور قوية
            </span>
          </label>
        </div>

        {settings.enforceStrongPasswords && (
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg space-y-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              متطلبات كلمة المرور:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.passwordRequirements.uppercase}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      passwordRequirements: {
                        ...settings.passwordRequirements,
                        uppercase: e.target.checked
                      }
                    })
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
                  حروف كبيرة
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.passwordRequirements.lowercase}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      passwordRequirements: {
                        ...settings.passwordRequirements,
                        lowercase: e.target.checked
                      }
                    })
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
                  حروف صغيرة
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.passwordRequirements.numbers}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      passwordRequirements: {
                        ...settings.passwordRequirements,
                        numbers: e.target.checked
                      }
                    })
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
                  أرقام
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.passwordRequirements.symbols}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      passwordRequirements: {
                        ...settings.passwordRequirements,
                        symbols: e.target.checked
                      }
                    })
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
                  رموز خاصة
                </span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* إعدادات الإشعارات */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          إعدادات الإشعارات
        </h3>

        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifyOnNewLogin}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifyOnNewLogin: e.target.checked
                })
              }
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
              إشعار عند تسجيل الدخول من جهاز جديد
            </span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifyOnPasswordChange}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifyOnPasswordChange: e.target.checked
                })
              }
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-2 text-sm text-gray-700 dark:text-gray-300">
              إشعار عند تغيير كلمة المرور
            </span>
          </label>
        </div>
      </div>

      {/* أزرار الإجراءات */}
      <div className="flex justify-end space-x-3 space-x-reverse pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          variant="secondary"
          onClick={() => setSettings({
            ...initialSettings!
          })}
        >
          إعادة تعيين
        </Button>
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </div>

      {/* رسالة النجاح */}
      {saved && (
        <div className="fixed bottom-4 left-4 bg-green-50 dark:bg-green-900/50 text-green-600 dark:text-green-400 px-4 py-2 rounded-lg shadow-lg">
          تم حفظ الإعدادات بنجاح
        </div>
      )}
    </div>
  );
};