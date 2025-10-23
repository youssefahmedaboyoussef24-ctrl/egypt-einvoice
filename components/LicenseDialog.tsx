import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert
} from '@mui/material';
import { LicenseValidationResult } from '../src/licensing/types';

interface LicenseDialogProps {
  open: boolean;
  onClose: () => void;
  onActivate: (licenseKey: string) => Promise<LicenseValidationResult>;
  currentLicense?: {
    companyName: string;
    expiryDate: string;
    invoicesRemaining?: number;
  } | null;
}

export const LicenseDialog: React.FC<LicenseDialogProps> = ({
  open,
  onClose,
  onActivate,
  currentLicense
}) => {
  const [licenseKey, setLicenseKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleActivate = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await onActivate(licenseKey);
      if (result.isValid) {
        setSuccess('تم تفعيل الترخيص بنجاح');
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('حدث خطأ أثناء تفعيل الترخيص');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>تفعيل الترخيص</DialogTitle>
      <DialogContent>
        {currentLicense ? (
          <Box mb={3}>
            <Typography variant="subtitle1" gutterBottom>
              معلومات الترخيص الحالي:
            </Typography>
            <Typography variant="body2">
              اسم الشركة: {currentLicense.companyName}
            </Typography>
            <Typography variant="body2">
              تاريخ الانتهاء: {new Date(currentLicense.expiryDate).toLocaleDateString('ar-EG')}
            </Typography>
            {currentLicense.invoicesRemaining !== undefined && (
              <Typography variant="body2">
                الفواتير المتبقية: {currentLicense.invoicesRemaining === -1 ? 'غير محدود' : currentLicense.invoicesRemaining}
              </Typography>
            )}
          </Box>
        ) : null}

        <TextField
          autoFocus
          margin="dense"
          label="مفتاح الترخيص"
          fullWidth
          variant="outlined"
          value={licenseKey}
          onChange={(e) => setLicenseKey(e.target.value)}
          disabled={loading}
          error={!!error}
          helperText={error}
          dir="ltr"
        />

        {success && (
          <Alert severity="success" sx={{ mt: 2 }}>
            {success}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          إلغاء
        </Button>
        <Button
          onClick={handleActivate}
          variant="contained"
          disabled={loading || !licenseKey}
          endIcon={loading && <CircularProgress size={20} />}
        >
          تفعيل
        </Button>
      </DialogActions>
    </Dialog>
  );
};