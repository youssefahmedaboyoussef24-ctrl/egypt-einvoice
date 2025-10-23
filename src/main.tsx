import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { ThemeProvider } from './context/ThemeContext';
import CssBaseline from '@mui/material/CssBaseline';
import router from './router';
import theme from './theme';
import './styles/index.css';

// Import providers
import { LocalizationProvider } from './context/LocalizationContext';
import { SettingsProvider } from './context/SettingsContext';
import { LicenseProvider } from './context/LicenseContext';

console.log('Starting application...');
const root = document.getElementById('root');
console.log('Root element:', root);

if (!root) {
  console.error('Root element not found!');
} else {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <ThemeProvider>
        <LocalizationProvider>
          <SettingsProvider>
            <LicenseProvider>
              <MuiThemeProvider theme={theme}>
                <CssBaseline />
                <RouterProvider router={router} />
              </MuiThemeProvider>
            </LicenseProvider>
          </SettingsProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </React.StrictMode>
  );
  console.log('Application rendered');
}