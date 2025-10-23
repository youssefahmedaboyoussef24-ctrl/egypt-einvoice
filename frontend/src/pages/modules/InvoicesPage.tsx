import React from 'react';
import { Box, Typography, Container } from '@mui/material';

const InvoicesPage: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          الفواتير
        </Typography>
        <Typography variant="body1">
          قائمة الفواتير الإلكترونية
        </Typography>
      </Box>
    </Container>
  );
};

export default InvoicesPage;
