import React, { useState, useEffect } from 'react';
import { LocalizationProvider } from './context/LocalizationContext';
import { SettingsProvider } from './context/SettingsContext';
import { LicenseProvider } from './context/LicenseContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppStateProvider } from './context/AppStateContext';
import './styles/themes.css';
import LauncherPage from './pages/LauncherPage';
import LoginPage from './pages/LoginPage';
import UserSetupPage from './pages/UserSetupPage';
import DashboardPage from './pages/DashboardPage';
import { Company, Page, User } from './types';

// عند بدء التطبيق لأول مرة، لا توجد شركات
const INITIAL_COMPANIES: Company[] = [];

function App() {
  const [page, setPage] = useState<Page>('launcher');
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [companies, setCompanies] = useState<Company[]>(INITIAL_COMPANIES);

  const handleSelectCompany = (company: Company) => {
    setActiveCompany(company);
    setPage('login');
  };

  const handleSetupNewCompany = (newCompanyData: Omit<Company, 'id' | 'lastLogin'>) => {
    const newCompany: Company = {
        ...newCompanyData,
        id: (companies.length + 1).toString(),
        lastLogin: new Date().toISOString()
    };
    setCompanies(prev => [...prev, newCompany]);
    setActiveCompany(newCompany);
    setPage('userSetup');
  };

  const handleBackToLauncher = () => {
    setActiveCompany(null);
    setCurrentUser(null);
    setPage('launcher');
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setPage('dashboard');
  };
  
  const handleSetupSuccess = (user: User) => {
    setCurrentUser(user);
    setPage('dashboard');
  };

  const handleLogout = () => {
    handleBackToLauncher();
  };


  const renderPage = () => {
    switch(page) {
      case 'login':
        return <LoginPage 
                  company={activeCompany!} 
                  onBack={handleBackToLauncher} 
                  onLoginSuccess={handleLoginSuccess}
                />;
      case 'userSetup':
        return <UserSetupPage 
                  company={activeCompany!} 
                  onBack={handleBackToLauncher} 
                  onSetupSuccess={handleSetupSuccess}
                />;
      case 'dashboard':
        return <DashboardPage 
                  company={activeCompany!} 
                  user={currentUser!} 
                  onLogout={handleLogout} 
                />;
      case 'launcher':
      default:
        return <LauncherPage 
                  companies={companies}
                  onConnect={handleSelectCompany} 
                  onCreateAndSetup={handleSetupNewCompany}
                />;
    }
  }

  return (
    <ThemeProvider>
      <LocalizationProvider>
        <SettingsProvider>
          <LicenseProvider>
            <div className="min-h-screen bg-background dark:bg-dark-background text-text-primary dark:text-dark-text-primary transition-colors duration-200">
              {renderPage()}
            </div>
          </LicenseProvider>
        </SettingsProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export default App;