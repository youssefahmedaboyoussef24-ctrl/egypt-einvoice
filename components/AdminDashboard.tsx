import React from 'react';
import { AdvancedPermissionsService } from '../backend/src/services/permissions/AdvancedPermissionsServiceV2';
import { ActivityTrackingService } from '../backend/src/services/activity/ActivityTrackingService';
import { SecureLocalStorageService } from '../backend/src/services/storage/SecureLocalStorageService';
import { TwoFactorAuthService } from '../backend/src/services/auth/TwoFactorAuthService';
import { SessionManagementService } from '../backend/src/services/auth/SessionManagementService';

import { ActivityMonitor } from './activity/ActivityMonitor';
import { StorageSettings } from './settings/StorageSettings';
import { SecuritySettings } from './settings/SecuritySettings';
import { PermissionManager } from './settings/PermissionManager';
import { BackupSettings } from './settings/BackupSettings';

interface AdminDashboardProps {
  services: {
    permissions: AdvancedPermissionsService;
    activity: ActivityTrackingService;
    storage: SecureLocalStorageService;
    twoFactor: TwoFactorAuthService;
    session: SessionManagementService;
  };
  userId: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ services, userId }) => {
  const [activeTab, setActiveTab] = React.useState<string>('security');

  const tabs = [
    {
      id: 'security',
      label: 'الأمان والخصوصية',
      icon: 'shield-check',
    },
    {
      id: 'permissions',
      label: 'الصلاحيات',
      icon: 'key',
    },
    {
      id: 'activity',
      label: 'سجل النشاط',
      icon: 'activity',
    },
    {
      id: 'storage',
      label: 'إدارة التخزين',
      icon: 'database',
    },
    {
      id: 'backup',
      label: 'النسخ الاحتياطي',
      icon: 'save',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* شريط التنقل العلوي */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  لوحة التحكم
                </h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* شريط التبويب */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8 space-x-reverse">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
              >
                <i className={`feather-${tab.icon} mr-2`}></i>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* محتوى التبويب */}
        <div className="py-6">
          {activeTab === 'security' && (
            <SecuritySettings
              userId={userId}
              twoFactorService={services.twoFactor}
              sessionService={services.session}
            />
          )}

          {activeTab === 'permissions' && (
            <PermissionManager
              permissionsService={services.permissions}
            />
          )}

          {activeTab === 'activity' && (
            <ActivityMonitor
              activityService={services.activity}
            />
          )}

          {activeTab === 'storage' && (
            <StorageSettings
              storageService={services.storage}
            />
          )}

          {activeTab === 'backup' && (
            <BackupSettings />
          )}
        </div>
      </div>

      {/* شريط المعلومات السفلي */}
      <div className="fixed bottom-0 inset-x-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-12">
            <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500 dark:text-gray-400">
              <div>
                <i className="feather-user mr-1"></i>
                المستخدم: {userId}
              </div>
              <div>
                <i className="feather-clock mr-1"></i>
                آخر تحديث: {new Date().toLocaleTimeString('ar-EG')}
              </div>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <button
                onClick={() => services.session.terminateAllSessions(userId)}
                className="text-red-600 dark:text-red-400 text-sm hover:text-red-700 dark:hover:text-red-300"
              >
                <i className="feather-log-out mr-1"></i>
                تسجيل الخروج من جميع الأجهزة
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};