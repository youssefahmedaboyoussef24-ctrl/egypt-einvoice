import React, { useState } from 'react';
import Button from '../../components/Button';

interface BackupSettingsProps {
  t: (key: string) => string;
}

const BackupSettings: React.FC<BackupSettingsProps> = ({ t }) => {
  const [backupStatus, setBackupStatus] = useState('');

  const handleBackup = async () => {
    try {
      setBackupStatus('Creating backup...');
      const result = await window.api.invokeMain('create-backup', {});
      
      if (result.success) {
        setBackupStatus(`Backup created successfully at ${result.path}`);
      } else {
        setBackupStatus(`Backup failed: ${result.error}`);
      }
    } catch (error) {
      setBackupStatus('Failed to create backup');
      console.error('Backup error:', error);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-1">
          {t('databaseBackup')}
        </h3>
        <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
          {t('backupDescription')}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <Button 
          onClick={handleBackup}
          variant="primary"
          className="w-fit"
        >
          {t('createBackup')}
        </Button>
        
        {backupStatus && (
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
            {backupStatus}
          </p>
        )}
      </div>
    </div>
  );
};

export default BackupSettings;