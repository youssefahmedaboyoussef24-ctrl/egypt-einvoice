import { Navigate, useNavigate } from 'react-router-dom';
import { Company, User } from '../types';
import LoginPage from './LoginPage';

const LoginWrapper = () => {
  const navigate = useNavigate();
  // هنا يمكنك استخدام السياق أو حالة التطبيق للحصول على البيانات المطلوبة
  const company: Company = {
    id: '1',
    name: 'Company Name',
    logoUrl: '/logo.png',
    lastLogin: new Date().toISOString(),
  };

  const handleBack = () => {
    navigate('/');
  };

  const handleLoginSuccess = (user: User) => {
    // حفظ بيانات المستخدم في السياق أو الحالة
    navigate('/dashboard');
  };

  return (
    <LoginPage
      company={company}
      onBack={handleBack}
      onLoginSuccess={handleLoginSuccess}
    />
  );
};

export default LoginWrapper;