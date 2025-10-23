import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Alert,
} from '@mui/material';
import {
  Lock as LockIcon,
  Security as SecurityIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { EncryptionConfig } from '../../../backend/src/services/security/AdvancedCryptoService';

interface SecuritySettingsProps {
  currentConfig: EncryptionConfig;
  onUpdateConfig: (config: EncryptionConfig) => Promise<void>;
  onChangeMasterPassword: (oldPassword: string, newPassword: string) => Promise<void>;
  onTestEncryption: () => Promise<void>;
}

export const SecuritySettings: React.FC<SecuritySettingsProps> = ({
  currentConfig,
  onUpdateConfig,
  onChangeMasterPassword,
  onTestEncryption,
}) => {
  const [config, setConfig] = useState<EncryptionConfig>(currentConfig);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showAlert, setShowAlert] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleConfigUpdate = async () => {
    try {
      await onUpdateConfig(config);
      setShowAlert({
        type: 'success',
        message: 'تم تحديث إعدادات التشفير بنجاح',
      });
    } catch (error) {
      setShowAlert({
        type: 'error',
        message: `فشل في تحديث الإعدادات: ${error.message}`,
      });
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      setShowAlert({
        type: 'error',
        message: 'كلمة المرور الجديدة غير متطابقة مع التأكيد',
      });
      return;
    }

    try {
      await onChangeMasterPassword(oldPassword, newPassword);
      setShowAlert({
        type: 'success',
        message: 'تم تغيير كلمة المرور الرئيسية بنجاح',
      });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setShowAlert({
        type: 'error',
        message: `فشل في تغيير كلمة المرور: ${error.message}`,
      });
    }
  };

  const handleTestEncryption = async () => {
    try {
      await onTestEncryption();
      setShowAlert({
        type: 'success',
        message: 'اختبار التشفير ناجح',
      });
    } catch (error) {
      setShowAlert({
        type: 'error',
        message: `فشل اختبار التشفير: ${error.message}`,
      });
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        <SecurityIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
        إعدادات الأمان والتشفير
      </Typography>

      {showAlert && (
        <Alert
          severity={showAlert.type}
          onClose={() => setShowAlert(null)}
          sx={{ mb: 3 }}
        >
          {showAlert.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* إعدادات التشفير */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <LockIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                إعدادات التشفير
              </Typography>

              <FormControl fullWidth margin="normal">
                <InputLabel>خوارزمية التشفير</InputLabel>
                <Select
                  value={config.algorithm}
                  onChange={(e) =>
                    setConfig({ ...config, algorithm: e.target.value })
                  }
                >
                  <MenuItem value="aes-256-gcm">AES-256-GCM</MenuItem>
                  <MenuItem value="aes-256-cbc">AES-256-CBC</MenuItem>
                  <MenuItem value="chacha20-poly1305">ChaCha20-Poly1305</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                margin="normal"
                type="number"
                label="طول المفتاح (بايت)"
                value={config.keyLength}
                onChange={(e) =>
                  setConfig({ ...config, keyLength: parseInt(e.target.value) })
                }
              />

              <TextField
                fullWidth
                margin="normal"
                type="number"
                label="طول الملح (بايت)"
                value={config.saltLength}
                onChange={(e) =>
                  setConfig({ ...config, saltLength: parseInt(e.target.value) })
                }
              />

              <TextField
                fullWidth
                margin="normal"
                type="number"
                label="طول IV (بايت)"
                value={config.ivLength}
                onChange={(e) =>
                  setConfig({ ...config, ivLength: parseInt(e.target.value) })
                }
              />

              <Box mt={2}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleConfigUpdate}
                >
                  تحديث الإعدادات
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={handleTestEncryption}
                  sx={{ ml: 1 }}
                >
                  اختبار التشفير
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* تغيير كلمة المرور الرئيسية */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <RefreshIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                تغيير كلمة المرور الرئيسية
              </Typography>

              <TextField
                fullWidth
                margin="normal"
                type="password"
                label="كلمة المرور الحالية"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />

              <TextField
                fullWidth
                margin="normal"
                type="password"
                label="كلمة المرور الجديدة"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <TextField
                fullWidth
                margin="normal"
                type="password"
                label="تأكيد كلمة المرور الجديدة"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <Box mt={2}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handlePasswordChange}
                  disabled={!oldPassword || !newPassword || !confirmPassword}
                >
                  تغيير كلمة المرور
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};