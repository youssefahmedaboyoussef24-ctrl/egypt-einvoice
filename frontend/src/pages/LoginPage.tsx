import React, { useState } from 'react';
import { Company, User } from '../types';
import { useLocalization } from '../context/LocalizationContext';
import { ICONS } from '../constants';
import Input from '../components/Input';
import Button from '../components/Button';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeSwitcher from '../components/ThemeSwitcher';

interface LoginPageProps {
    company: Company;
    onBack: () => void;
    onLoginSuccess: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ company, onBack, onLoginSuccess }) => {
    const { t } = useLocalization();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Mock login logic
        if (username && password) {
            console.log(`Logging in for ${company.name} with user: ${username}`);
            onLoginSuccess({ username });
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="absolute top-4 right-4 flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeSwitcher />
            </div>
            <div className="w-full max-w-sm">
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 bg-surface dark:bg-dark-surface rounded-full flex items-center justify-center text-primary border border-border dark:border-dark-border">
                        {ICONS.building}
                    </div>
                </div>
                <h1 className="text-2xl font-bold text-center text-text-primary dark:text-dark-text-primary mb-2">{t('loginTitle')}</h1>
                <h2 className="text-lg text-center text-text-secondary dark:text-dark-text-secondary mb-8">{company.name}</h2>
                
                <form onSubmit={handleLogin} className="bg-surface dark:bg-dark-surface p-8 rounded-lg border border-border dark:border-dark-border space-y-6">
                    <Input
                        id="username"
                        label={t('username')}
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
                    <Button type="submit" className="w-full">
                        {t('login')}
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

export default LoginPage;