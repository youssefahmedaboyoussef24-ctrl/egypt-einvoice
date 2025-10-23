import React, { useState } from 'react';
import { LocalizationProvider } from './context/LocalizationContext';
import { SettingsProvider } from './context/SettingsContext';
import { LicenseProvider } from './context/LicenseContext';
import { ThemeProvider } from './context/ThemeContext';
import LauncherPage from './pages/LauncherPage';
import LoginPage from './pages/LoginPage';
import UserSetupPage from './pages/UserSetupPage';
import DashboardPage from './pages/DashboardPage';
import { Company, Page, User } from './types';

const MOCK_COMPANIES: Company[] = [
  { id: '1', name: 'Al-Ahram Trading Co.', logoUrl: '', lastLogin: '2023-10-26T10:00:00Z' },
  { id: '2', name: 'Nile Logistics Services', logoUrl: '', lastLogin: '2023-10-25T14:30:00Z' },
  { id: '3', name: 'Pyramid Manufacturing', logoUrl: '', lastLogin: '2023-10-24T09:15:00Z' },
];

function App() {
  const [page, setPage] = useState<Page>('launcher');
  const [activeCompany, setActiveCompany] = useState<Company | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);

  React.useEffect(() => {
    // جلب قائمة الشركات من قاعدة البيانات عبر IPC
    // @ts-ignore
    if (window.api && window.api.invokeMain) {
      window.api.invokeMain('list-companies', null).then((companyNames: string[]) => {
        const loadedCompanies = companyNames.map((name, idx) => ({
          id: (idx + 1).toString(),
          name,
          logoUrl: '',
          lastLogin: ''
        }));
        setCompanies(loadedCompanies);
      });
    }
  }, []);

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
    <LocalizationProvider>
      <ThemeProvider>
        <SettingsProvider>
          <LicenseProvider>
              <div className="bg-background dark:bg-dark-background min-h-screen text-text-primary dark:text-dark-text-primary font-sans">
                {renderPage()}
              </div>
          </LicenseProvider>
        </SettingsProvider>
      </ThemeProvider>
    </LocalizationProvider>
  );
}

export default App;