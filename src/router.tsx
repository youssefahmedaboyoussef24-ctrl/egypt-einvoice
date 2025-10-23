import { createBrowserRouter } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginWrapper from './pages/LoginWrapper';
import DashboardWrapper from './pages/DashboardWrapper';
import InvoicesPage from './pages/modules/InvoicesPage';
import SettingsPage from './pages/modules/SettingsPage';
import LauncherPage from './pages/LauncherPage';
import { Company } from './types';

// Fallback components for lazy loading
const Loading = () => <div>جاري التحميل...</div>;
const Error = () => <div>حدث خطأ في التحميل</div>;

// Mock data for testing
const mockCompanies: Company[] = [
  {
    id: '1',
    name: 'شركة الأهرام للتجارة',
    logoUrl: '/logo.png',
    lastLogin: new Date().toISOString(),
  }
];

const router = createBrowserRouter([
  {
    path: '/',
    element: <LauncherPage 
      companies={mockCompanies}
      onConnect={(company) => {
        console.log('Connecting to company:', company);
        // Navigate to login page with company info
        window.location.href = `/login?companyId=${company.id}`;
      }}
      onCreateAndSetup={(newCompany) => {
        console.log('Creating new company:', newCompany);
        // Navigate to setup page
        window.location.href = '/setup';
      }}
    />,
  },
  {
    path: '/login',
    element: <LoginWrapper />,
  },
  {
    path: '/register',
    element: <LoginWrapper />,
  },
  {
    path: '/dashboard',
    element: <DashboardWrapper />,
    children: [
      {
        path: 'invoices',
        element: <InvoicesPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage onActivate={() => console.log('Activate clicked')} />,
      },
    ],
  },
]);

export default router;