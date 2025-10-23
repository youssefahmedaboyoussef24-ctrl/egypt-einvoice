import { Outlet, useNavigate } from 'react-router-dom';
import { Company, User } from '../types';
import DashboardPage from './DashboardPage';
import { useSettings } from '../context/SettingsContext';

// مكون التغليف للوحة التحكم
const DashboardWrapper = () => {
  const navigate = useNavigate();
  const { clearSettings } = useSettings();
  
  // Load company and user data from localStorage or context
  const company: Company = JSON.parse(localStorage.getItem('currentCompany') || '{}');
  const user: User = JSON.parse(localStorage.getItem('currentUser') || '{}');
  
  const handleLogout = () => {
    // Clear all session data
    localStorage.removeItem('currentCompany');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    clearSettings();
    
    // Navigate to launcher page
    navigate('/');
  };

  return (
    <>
      <DashboardPage
        company={company}
        user={user}
        onLogout={handleLogout}
      />
      <Outlet />
    </>
  );
};

export default DashboardWrapper;