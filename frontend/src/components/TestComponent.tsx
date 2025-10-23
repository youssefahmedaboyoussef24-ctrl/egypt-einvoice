import React from 'react';
import { Box, Typography } from '@mui/material';

const TestComponent = () => {
  console.log('Rendering TestComponent');
  return (
    <Box
      sx={{
        p: 4,
        m: 4,
        backgroundColor: '#e3f2fd',
        border: '2px solid #2196f3',
        borderRadius: 2,
      }}
    >
      <Typography variant="h4" component="h1" gutterBottom>
        مرحباً بك في النظام
      </Typography>
      <Typography variant="body1">
        إذا كنت ترى هذا النص، فهذا يعني أن React يعمل بشكل صحيح!
      </Typography>
    </Box>
  );
};

export default TestComponent;