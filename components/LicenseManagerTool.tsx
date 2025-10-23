import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  FormControlLabel,
  Switch,
  Alert,
  Snackbar
} from '@mui/material';
import { LicenseGenerator } from '../src/licensing/licenseGenerator';
import { License } from '../src/licensing/types';

// يجب تغيير هذا المفتاح في بيئة الإنتاج وتخزينه بشكل آمن
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'your-admin-secret-key';

export const LicenseManagerTool: React.FC = () => {
  const [licenseData, setLicenseData] = useState({
    companyName: '',
    taxId: '',
    durationInDays: 365,
    maxInvoices: -1,
  });

  const [features, setFeatures] = useState({
    unlimitedInvoices: true,
    multipleUsers: true,
    dataExport: true,
    customReports: true,
    apiAccess: true,
  });

  const [generatedKey, setGeneratedKey] = useState('');
  const [notification, setNotification] = useState({ show: false, message: '', severity: 'success' as 'success' | 'error' });

  const handleGenerateLicense = () => {
    try {
      const generator = new LicenseGenerator(ADMIN_SECRET_KEY);
      const license = generator.createStandardLicense(
        licenseData.companyName,
        licenseData.taxId,
        licenseData.durationInDays,
        features.unlimitedInvoices ? -1 : licenseData.maxInvoices
      );

      // تحديث الميزات
      license.features = {
        ...features,
        unlimitedInvoices: features.unlimitedInvoices
      };

      const key = generator.generateLicenseKey(license);
      setGeneratedKey(key);
      setNotification({
        show: true,
        message: 'تم إنشاء مفتاح الترخيص بنجاح',
        severity: 'success'
      });
    } catch (error) {
      setNotification({
        show: true,
        message: 'حدث خطأ أثناء إنشاء مفتاح الترخيص',
        severity: 'error'
      });
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          أداة إدارة التراخيص
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="اسم الشركة"
              value={licenseData.companyName}
              onChange={(e) => setLicenseData({ ...licenseData, companyName: e.target.value })}
              margin="normal"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="الرقم الضريبي"
              value={licenseData.taxId}
              onChange={(e) => setLicenseData({ ...licenseData, taxId: e.target.value })}
              margin="normal"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="مدة الترخيص (بالأيام)"
              value={licenseData.durationInDays}
              onChange={(e) => setLicenseData({ ...licenseData, durationInDays: parseInt(e.target.value) })}
              margin="normal"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="عدد الفواتير"
              value={licenseData.maxInvoices}
              onChange={(e) => setLicenseData({ ...licenseData, maxInvoices: parseInt(e.target.value) })}
              margin="normal"
              disabled={features.unlimitedInvoices}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            الميزات المفعلة
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={features.unlimitedInvoices}
                    onChange={(e) => setFeatures({ ...features, unlimitedInvoices: e.target.checked })}
                  />
                }
                label="فواتير غير محدودة"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={features.multipleUsers}
                    onChange={(e) => setFeatures({ ...features, multipleUsers: e.target.checked })}
                  />
                }
                label="مستخدمين متعددين"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={features.dataExport}
                    onChange={(e) => setFeatures({ ...features, dataExport: e.target.checked })}
                  />
                }
                label="تصدير البيانات"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={features.customReports}
                    onChange={(e) => setFeatures({ ...features, customReports: e.target.checked })}
                  />
                }
                label="تقارير مخصصة"
              />
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={handleGenerateLicense}
            disabled={!licenseData.companyName || !licenseData.taxId}
          >
            إنشاء مفتاح الترخيص
          </Button>
        </Box>

        {generatedKey && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              مفتاح الترخيص
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              value={generatedKey}
              InputProps={{
                readOnly: true,
              }}
            />
            <Button
              variant="outlined"
              sx={{ mt: 1 }}
              onClick={() => navigator.clipboard.writeText(generatedKey)}
            >
              نسخ المفتاح
            </Button>
          </Box>
        )}

        <Snackbar
          open={notification.show}
          autoHideDuration={6000}
          onClose={() => setNotification({ ...notification, show: false })}
        >
          <Alert severity={notification.severity} sx={{ width: '100%' }}>
            {notification.message}
          </Alert>
        </Snackbar>
      </Paper>
    </Container>
  );
};