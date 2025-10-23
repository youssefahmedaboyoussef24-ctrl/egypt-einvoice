import React, { useState } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { AppUser } from '../types';
import Button from './Button';
import Input from './Input';
import { ICONS } from '../constants';

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (user: Omit<AppUser, 'id' | 'lastActive'>) => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose, onAddUser }) => {
  const { t } = useLocalization();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AppUser['role']>('Standard');

  const handleAdd = () => {
    if (name && email) {
      onAddUser({ name, email, role });
      // Reset form and close
      setName('');
      setEmail('');
      setRole('Standard');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-md m-4 p-6 border border-border dark:border-dark-border animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">{t('addUserTitle')}</h2>
          <button onClick={onClose} className="text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary">
            {ICONS.close}
          </button>
        </div>
        <div className="space-y-4">
          <Input 
            id="userName"
            label={t('userName')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input 
            id="userEmail"
            label={t('userEmail')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div>
            <label htmlFor="userRole" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{t('userRole')}</label>
            <select
                id="userRole"
                value={role}
                onChange={(e) => setRole(e.target.value as AppUser['role'])}
                className="w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-md py-2 px-3 text-text-primary dark:text-dark-text-primary focus:ring-primary focus:border-primary"
            >
                <option value="Standard">{t('roleStandard')}</option>
                <option value="Admin">{t('roleAdmin')}</option>
                <option value="Read-only">{t('roleReadOnly')}</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-4 mt-6">
          <Button variant="secondary" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant="primary" onClick={handleAdd}>
            {t('addUser')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddUserModal;