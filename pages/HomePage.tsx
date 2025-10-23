import React from 'react';
import { Box, Container, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography
          component="h1"
          variant="h2"
          align="center"
          color="text.primary"
          gutterBottom
        >
          نظام الفواتير الإلكترونية المصري
        </Typography>
        <Typography variant="h5" align="center" color="text.secondary" paragraph>
          نظام متكامل لإدارة وإصدار الفواتير الإلكترونية المتوافقة مع متطلبات مصلحة الضرائب المصرية
        </Typography>
        <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
          <Button
            component={Link}
            to="/login"
            variant="contained"
            size="large"
            color="primary"
          >
            تسجيل الدخول
          </Button>
          <Button
            component={Link}
            to="/register"
            variant="outlined"
            size="large"
          >
            تسجيل جديد
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default HomePage;