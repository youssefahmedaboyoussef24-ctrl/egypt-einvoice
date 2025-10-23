import React, { useState } from 'react';
import { Company, User } from '../types';
import { useLocalization } from '../context/LocalizationContext';
import { ICONS } from '../constants';
import Input from '../components/Input';
import Button from '../components/Button';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeSwitcher from '../components/ThemeSwitcher';

interface UserSetupPageProps {
    company: Company;
    onBack: () => void;
    onSetupSuccess: (user: User) => void;
}

const UserSetupPage: React.FC<UserSetupPageProps> = ({ company, onBack, onSetupSuccess }) => {
    const { t } = useLocalization();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const handleCreateAdmin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError(t('passwordsDoNotMatch'));
            return;
        }
        setError('');
        // Mock admin creation and login logic
        if (username && password) {
            console.log(`Creating admin for ${company.name} with user: ${username}`);
            onSetupSuccess({ username });
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
             <div className="absolute top-4 right-4 flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeSwitcher />
            </div>
            <div className="w-full max-w-md">
                <h1 className="text-2xl font-bold text-center text-text-primary dark:text-dark-text-primary mb-2">{t('userSetupTitle')}</h1>
                <h2 className="text-lg text-center text-text-secondary dark:text-dark-text-secondary mb-4">{company.name}</h2>
                <p className="text-sm text-center text-text-secondary dark:text-dark-text-secondary mb-8">{t('welcome')}</p>
                
                <form onSubmit={handleCreateAdmin} className="bg-surface dark:bg-dark-surface p-8 rounded-lg border border-border dark:border-dark-border space-y-4">
                    <Input
                        id="adminUsername"
                        label={t('adminUsername')}
                        icon={ICONS.user}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        type="text"
                        required
                    />
                    <Input
                        id="password"
                        label={t('password')}
                        icon={ICONS.lock}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        type="password"
                        required
                    />
                     <Input
                        id="confirmPassword"
                        label={t('confirmPassword')}
                        icon={ICONS.lock}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        type="password"
                        required
                    />
                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    <Button type="submit" className="w-full !mt-6">
                        {t('createAdminAndLogin')}
                    </Button>
                </form>

                <div className="text-center mt-6">
                    <Button variant="ghost" onClick={onBack} icon={ICONS.back}>
                        {t('backToSelection')}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default UserSetupPage;