import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { ERPProvider } from '../../../backend/src/types/integration';

interface ERPIntegrationSettingsProps {
  enabled: boolean;
  provider: ERPProvider;
  host: string;
  port: number;
  database: string;
  username: string;
  autoSync: boolean;
  syncInterval: number;
  onSave: (config: any) => void;
  onTest: () => Promise<boolean>;
}

export const ERPIntegrationSettings: React.FC<ERPIntegrationSettingsProps> = ({
  enabled,
  provider,
  host,
  port,
  database,
  username,
  autoSync,
  syncInterval,
  onSave,
  onTest,
}) => {
  const [isEnabled, setIsEnabled] = React.useState(enabled);
  const [formData, setFormData] = React.useState({
    provider,
    host,
    port,
    database,
    username,
    password: '',
    autoSync,
    syncInterval,
  });
  const [isTesting, setIsTesting] = React.useState(false);
  const [testResult, setTestResult] = React.useState<boolean | null>(null);

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleTest = async () => {
    setIsTesting(true);
    try {
      const result = await onTest();
      setTestResult(result);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <Card>
      <CardContent>
        <Box mb={3}>
          <Typography variant="h5" gutterBottom>
            إعدادات التكامل مع نظام ERP
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                color="primary"
              />
            }
            label="تفعيل التكامل"
          />
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>نظام ERP</InputLabel>
              <Select
                value={formData.provider}
                onChange={(e) => handleChange('provider')(e as any)}
                disabled={!isEnabled}
              >
                {Object.values(ERPProvider).map((p) => (
                  <MenuItem key={p} value={p}>
                    {p}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="عنوان الخادم"
              value={formData.host}
              onChange={handleChange('host')}
              disabled={!isEnabled}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="المنفذ"
              type="number"
              value={formData.port}
              onChange={handleChange('port')}
              disabled={!isEnabled}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="قاعدة البيانات"
              value={formData.database}
              onChange={handleChange('database')}
              disabled={!isEnabled}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="اسم المستخدم"
              value={formData.username}
              onChange={handleChange('username')}
              disabled={!isEnabled}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="كلمة المرور"
              type="password"
              value={formData.password}
              onChange={handleChange('password')}
              disabled={!isEnabled}
            />
          </Grid>

          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.autoSync}
                  onChange={(e) => handleChange('autoSync')(e as any)}
                  color="primary"
                  disabled={!isEnabled}
                />
              }
              label="مزامنة تلقائية"
            />
          </Grid>

          {formData.autoSync && (
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="فترة المزامنة (دقائق)"
                type="number"
                value={formData.syncInterval}
                onChange={handleChange('syncInterval')}
                disabled={!isEnabled}
              />
            </Grid>
          )}
        </Grid>

        <Box mt={3} display="flex" gap={2}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSave}
            disabled={!isEnabled}
          >
            حفظ الإعدادات
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleTest}
            disabled={!isEnabled || isTesting}
          >
            {isTesting ? 'جاري الاختبار...' : 'اختبار الاتصال'}
          </Button>
        </Box>

        {testResult !== null && (
          <Box mt={2}>
            <Typography
              color={testResult ? 'success.main' : 'error.main'}
            >
              {testResult
                ? 'تم الاتصال بنجاح'
                : 'فشل الاتصال، يرجى التحقق من الإعدادات'}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};