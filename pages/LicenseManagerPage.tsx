import React from 'react';
import { LicenseManagerTool } from '../components/LicenseManagerTool';
import { Box, Typography, Container } from '@mui/material';

export const LicenseManagerPage: React.FC = () => {
  // التحقق من صلاحيات المسؤول (يمكن إضافة المزيد من التحقق هنا)
  const isAdmin = process.env.NODE_ENV === 'development' || localStorage.getItem('isAdmin') === 'true';

  if (!isAdmin) {
    return (
      <Container>
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="h4" color="error">
            غير مصرح بالوصول
          </Typography>
          <Typography variant="body1" sx={{ mt: 2 }}>
            عذراً، هذه الصفحة متاحة فقط للمسؤولين.
          </Typography>
        </Box>
      </Container>
    );
  }

  return <LicenseManagerTool />;
};

export default LicenseManagerPage;