import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { Company, User, DashboardModule } from '../types';
import { useLocalization } from '../context/LocalizationContext';
import { useLicense } from '../context/LicenseContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeSwitcher from '../components/ThemeSwitcher';
import DashboardHomePage from './modules/DashboardHomePage';
import InvoicesContainerPage from './modules/invoices/InvoicesContainerPage';
import ArchivePage from './modules/ArchivePage';
import SettingsPage from './modules/SettingsPage';
import TrialBanner from '../components/TrialBanner';
import ActivationModal from '../components/ActivationModal';
import AccountsPage from './modules/AccountsPage';
import ProductsServicesPage from './modules/ProductsServicesPage';
import PurchasesPage from './modules/PurchasesPage';
import ReportsContainerPage from './modules/reports/ReportsContainerPage';


interface DashboardPageProps {
  company: Company;
  user: User;
  onLogout: () => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ company, user, onLogout }) => {
    const { t } = useLocalization();
    const { license } = useLicense();
    const [activeModule, setActiveModule] = useState<DashboardModule>('dashboard');
    const [isActivationModalOpen, setIsActivationModalOpen] = useState(false);
    const [isFromLimit, setIsFromLimit] = useState(false);

    const handleOpenActivationModal = (fromLimit: boolean = false) => {
        setIsFromLimit(fromLimit);
        setIsActivationModalOpen(true);
    };

    const renderModulePage = () => {
        switch (activeModule) {
            case 'invoices':
                return <InvoicesContainerPage onRequireActivation={() => handleOpenActivationModal(true)} />;
            case 'products':
                return <ProductsServicesPage />;
            case 'purchases':
                return <PurchasesPage />;
            case 'accounts':
                return <AccountsPage />;
            case 'reports':
                return <ReportsContainerPage />;
            case 'archive':
                return <ArchivePage />;
            case 'settings':
                return <SettingsPage onActivate={() => handleOpenActivationModal(false)} />;
            case 'dashboard':
            default:
                return <DashboardHomePage />;
        }
    };

    const getPageTitle = () => {
        if (activeModule === 'dashboard') return `${t('welcomeMessage')} ${user.username}`;
        if (activeModule === 'products') return t('productsAndServices');

        const key = activeModule as string;
        const navTitle = t(key);

        if (activeModule === 'invoices') return `${t('sales')} / ${navTitle}`;
        
        return navTitle;
    }

    return (
        <div className="flex h-screen">
            <Sidebar 
                company={company} 
                user={user} 
                onLogout={onLogout} 
                activeModule={activeModule}
                onSelectModule={setActiveModule}
            />
            <main className="flex-1 flex flex-col bg-background dark:bg-dark-background overflow-hidden">
                {license.status === 'trial' && <TrialBanner onActivate={() => handleOpenActivationModal(false)} />}
                <header className="flex justify-between items-center p-4 border-b border-border dark:border-dark-border bg-surface dark:bg-dark-surface flex-shrink-0">
                    <h1 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">
                        {getPageTitle()}
                    </h1>
                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <ThemeSwitcher />
                    </div>
                </header>
                <div className="flex-1 p-4 sm:p-8 overflow-y-auto">
                    {renderModulePage()}
                </div>
            </main>
            <ActivationModal 
                isOpen={isActivationModalOpen}
                onClose={() => setIsActivationModalOpen(false)}
                isFromLimit={isFromLimit}
            />
        </div>
    );
};

export default DashboardPage;