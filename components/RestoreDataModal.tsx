import React, { useState, useCallback, useEffect } from 'react';
import { Dialog } from '@headlessui/react';
import { Button } from './Button';
import { useDatabase } from '../context/DatabaseContext';
import { RestoreProgress } from '../backend/src/services/backup/DataRestoreService';

interface RestoreDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  backupPath?: string;
}

export const RestoreDataModal: React.FC<RestoreDataModalProps> = ({
  isOpen,
  onClose,
  backupPath,
}) => {
  const { restoreService } = useDatabase();
  const [restoreConfig, setRestoreConfig] = useState({
    validateData: true,
    rollbackOnError: true,
    restoreSettings: true,
    restoreUserData: true,
  });
  const [progress, setProgress] = useState<RestoreProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setProgress(null);
      setError(null);
      setIsRestoring(false);
    }
  }, [isOpen]);

  const handleConfigChange = useCallback(
    (key: keyof typeof restoreConfig) => {
      setRestoreConfig((prev) => ({
        ...prev,
        [key]: !prev[key],
      }));
    },
    []
  );

  const handleRestore = useCallback(async () => {
    if (!backupPath || isRestoring) return;

    setIsRestoring(true);
    setError(null);

    try {
      restoreService.on('progress', setProgress);
      await restoreService.restoreFromBackup(backupPath, restoreConfig);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء الاستعادة');
    } finally {
      setIsRestoring(false);
      restoreService.removeListener('progress', setProgress);
    }
  }, [backupPath, restoreConfig, restoreService, onClose, isRestoring]);

  const handleCancel = useCallback(async () => {
    if (isRestoring) {
      await restoreService.cancelRestore();
    }
    onClose();
  }, [isRestoring, restoreService, onClose]);

  return (
    <Dialog
      open={isOpen}
      onClose={() => !isRestoring && onClose()}
      className="relative z-50"
    >
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center">
        <Dialog.Panel className="w-full max-w-md rounded bg-white p-6 shadow-xl dark:bg-gray-800">
          <Dialog.Title className="text-lg font-medium text-gray-900 dark:text-white">
            استعادة البيانات
          </Dialog.Title>

          <div className="mt-4">
            {error && (
              <div className="mb-4 rounded-md bg-red-50 p-4 text-red-600 dark:bg-red-900/50 dark:text-red-400">
                {error}
              </div>
            )}

            {progress && (
              <div className="mb-4">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    {progress.currentItem}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {Math.round(progress.progress)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-2 rounded-full bg-blue-600 transition-all"
                    style={{ width: `${progress.progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-3">
              <label className="flex items-center space-x-3 space-x-reverse">
                <input
                  type="checkbox"
                  checked={restoreConfig.validateData}
                  onChange={() => handleConfigChange('validateData')}
                  disabled={isRestoring}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  التحقق من صحة البيانات قبل الاستعادة
                </span>
              </label>

              <label className="flex items-center space-x-3 space-x-reverse">
                <input
                  type="checkbox"
                  checked={restoreConfig.rollbackOnError}
                  onChange={() => handleConfigChange('rollbackOnError')}
                  disabled={isRestoring}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  التراجع عن التغييرات في حالة حدوث خطأ
                </span>
              </label>

              <label className="flex items-center space-x-3 space-x-reverse">
                <input
                  type="checkbox"
                  checked={restoreConfig.restoreSettings}
                  onChange={() => handleConfigChange('restoreSettings')}
                  disabled={isRestoring}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  استعادة إعدادات النظام
                </span>
              </label>

              <label className="flex items-center space-x-3 space-x-reverse">
                <input
                  type="checkbox"
                  checked={restoreConfig.restoreUserData}
                  onChange={() => handleConfigChange('restoreUserData')}
                  disabled={isRestoring}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  استعادة بيانات المستخدمين
                </span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3 space-x-reverse">
            <Button
              onClick={handleCancel}
              variant="secondary"
              disabled={isRestoring}
            >
              {isRestoring ? 'إيقاف' : 'إلغاء'}
            </Button>
            <Button
              onClick={handleRestore}
              variant="primary"
              disabled={!backupPath || isRestoring}
            >
              {isRestoring ? 'جاري الاستعادة...' : 'استعادة'}
            </Button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};