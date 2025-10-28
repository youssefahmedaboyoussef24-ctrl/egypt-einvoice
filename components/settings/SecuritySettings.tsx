import React, { useState, useEffect } from 'react';
import { Button } from '../Button';
import Input from '../Input';
import { TwoFactorAuthService } from '../../backend/src/services/auth/TwoFactorAuthService';
import { SessionManagementService, Session } from '../../backend/src/services/auth/SessionManagementService';

interface SecuritySettingsProps {
  userId: string;
  twoFactorService: TwoFactorAuthService;
  sessionService: SessionManagementService;
}

export const SecuritySettings: React.FC<SecuritySettingsProps> = ({
  userId,
  twoFactorService,
  sessionService
}) => {
  // حالة المصادقة الثنائية
  const [twoFactorStatus, setTwoFactorStatus] = useState<{
    enabled: boolean;
    backupCodesRemaining: number;
    lastVerified?: Date;
  }>();
  const [setupData, setSetupData] = useState<{
    secret: string;
    qrCode: string;
    backupCodes: string[];
  }>();
  const [token, setToken] = useState('');
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  // تحميل البيانات
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const status = await twoFactorService.getTwoFactorStatus(userId);
      const sessions = await sessionService.getSessions({ userId, status: ['active'] });
      setTwoFactorStatus(status);
      setActiveSessions(sessions);
    } catch (err) {
      setError('فشل في تحميل البيانات');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // إعداد المصادقة الثنائية
  const handleSetup = async () => {
    try {
      const data = await twoFactorService.setupTwoFactor(userId);
      setSetupData(data);
    } catch (err) {
      setError('فشل في إعداد المصادقة الثنائية');
      console.error(err);
    }
  };

  // تفعيل المصادقة الثنائية
  const handleEnable = async () => {
    try {
      const success = await twoFactorService.enableTwoFactor(userId, token);
      if (success) {
        await loadData();
        setToken('');
        setSetupData(undefined);
      } else {
        setError('رمز التحقق غير صحيح');
      }
    } catch (err) {
      setError('فشل في تفعيل المصادقة الثنائية');
      console.error(err);
    }
  };

  // إلغاء تفعيل المصادقة الثنائية
  const handleDisable = async () => {
    try {
      const success = await twoFactorService.disableTwoFactor(userId, token);
      if (success) {
        await loadData();
        setToken('');
      } else {
        setError('رمز التحقق غير صحيح');
      }
    } catch (err) {
      setError('فشل في إلغاء تفعيل المصادقة الثنائية');
      console.error(err);
    }
  };

  // إنهاء جلسة
  const handleTerminateSession = async (sessionId: string) => {
    try {
      await sessionService.terminateSession();
      await loadData();
    } catch (err) {
      setError('فشل في إنهاء الجلسة');
      console.error(err);
    }
  };

  // تنسيق التاريخ
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/50 p-4 rounded-lg text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* المصادقة الثنائية */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          المصادقة الثنائية
        </h2>

        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : twoFactorStatus?.enabled ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  المصادقة الثنائية مفعلة
                </p>
                {twoFactorStatus.lastVerified && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    آخر تحقق: {formatDate(twoFactorStatus.lastVerified)}
                  </p>
                )}
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  رموز النسخ الاحتياطي المتبقية:{' '}
                  {twoFactorStatus.backupCodesRemaining}
                </p>
              </div>
              <div className="space-x-2 space-x-reverse">
                <Button
                  variant="secondary"
                  onClick={() => twoFactorService.regenerateBackupCodes(userId, token)}
                >
                  إعادة إنشاء رموز النسخ الاحتياطي
                </Button>
                <Button variant="danger" onClick={handleDisable}>
                  إلغاء التفعيل
                </Button>
              </div>
            </div>

            <div>
              <Input
                type="text"
                placeholder="رمز التحقق"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        ) : setupData ? (
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                1. امسح رمز QR باستخدام تطبيق المصادقة
              </p>
              <img
                src={setupData.qrCode}
                alt="QR Code"
                className="mx-auto h-48 w-48"
              />
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                أو أدخل هذا المفتاح يدوياً: {setupData.secret}
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                2. احفظ رموز النسخ الاحتياطي في مكان آمن
              </p>
              <div className="grid grid-cols-2 gap-2">
                {setupData.backupCodes.map((code, index) => (
                  <div
                    key={index}
                    className="bg-white dark:bg-gray-600 p-2 rounded text-center font-mono"
                  >
                    {code}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                3. أدخل رمز التحقق من تطبيق المصادقة
              </p>
              <Input
                type="text"
                placeholder="رمز التحقق"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="flex justify-end space-x-2 space-x-reverse">
              <Button variant="secondary" onClick={() => setSetupData(undefined)}>
                إلغاء
              </Button>
              <Button variant="primary" onClick={handleEnable}>
                تفعيل
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              المصادقة الثنائية توفر طبقة إضافية من الحماية لحسابك
            </p>
            <Button variant="primary" onClick={handleSetup}>
              إعداد المصادقة الثنائية
            </Button>
          </div>
        )}
      </div>

      {/* الجلسات النشطة */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            الجلسات النشطة
          </h2>
          <Button
            variant="danger"
            onClick={async () => {
              for (const session of activeSessions) {
                await sessionService.terminateSession();
              }
              setActiveSessions([]);
            }}
          >
            إنهاء جميع الجلسات
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : activeSessions.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            لا توجد جلسات نشطة
          </p>
        ) : (
          <div className="space-y-4">
            {activeSessions.map((session) => (
              <div
                key={session.id}
                className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {session.deviceInfo.userAgent}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      IP: {session.deviceInfo.ip}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      بدأت في: {formatDate(session.startTime)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      آخر نشاط: {formatDate(session.lastActivity)}
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleTerminateSession(session.id)}
                  >
                    إنهاء الجلسة
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};