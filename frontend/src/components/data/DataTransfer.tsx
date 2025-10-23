import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Switch,
  FormControlLabel,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Download as DownloadIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { DataExportConfig, DataImportConfig } from '../../../backend/src/types/integration';

interface DataTransferProps {
  onExport: (config: DataExportConfig) => Promise<string>;
  onImport: (config: DataImportConfig) => Promise<void>;
}

export const DataTransfer: React.FC<DataTransferProps> = ({ onExport, onImport }) => {
  const [exportConfig, setExportConfig] = useState<DataExportConfig>({
    format: 'excel',
    destination: '',
    compression: false,
    encryption: false,
  });

  const [importConfig, setImportConfig] = useState<DataImportConfig>({
    source: '',
    format: 'excel',
    validation: true,
    duplicateHandling: 'skip',
  });

  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState<{ status: 'success' | 'error'; message: string } | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setResult(null);
    try {
      const path = await onExport(exportConfig);
      setResult({
        status: 'success',
        message: `تم تصدير البيانات بنجاح إلى ${path}`,
      });
    } catch (error) {
      setResult({
        status: 'error',
        message: `فشل في تصدير البيانات: ${error.message}`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    setIsImporting(true);
    setResult(null);
    try {
      await onImport(importConfig);
      setResult({
        status: 'success',
        message: 'تم استيراد البيانات بنجاح',
      });
    } catch (error) {
      setResult({
        status: 'error',
        message: `فشل في استيراد البيانات: ${error.message}`,
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Box>
      <Grid container spacing={3}>
        {/* تصدير البيانات */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <DownloadIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                تصدير البيانات
              </Typography>

              <Box mt={3}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>تنسيق الملف</InputLabel>
                  <Select
                    value={exportConfig.format}
                    onChange={(e) =>
                      setExportConfig({ ...exportConfig, format: e.target.value as any })
                    }
                  >
                    <MenuItem value="excel">Excel</MenuItem>
                    <MenuItem value="csv">CSV</MenuItem>
                    <MenuItem value="json">JSON</MenuItem>
                  </Select>
                </FormControl>

                <TextField
                  fullWidth
                  margin="normal"
                  label="مسار التصدير"
                  value={exportConfig.destination}
                  onChange={(e) =>
                    setExportConfig({ ...exportConfig, destination: e.target.value })
                  }
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={exportConfig.encryption}
                      onChange={(e) =>
                        setExportConfig({ ...exportConfig, encryption: e.target.checked })
                      }
                    />
                  }
                  label="تشفير الملف"
                />

                <Box mt={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleExport}
                    disabled={isExporting}
                    startIcon={isExporting ? <CircularProgress size={20} /> : <DownloadIcon />}
                  >
                    {isExporting ? 'جاري التصدير...' : 'تصدير'}
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* استيراد البيانات */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <UploadIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                استيراد البيانات
              </Typography>

              <Box mt={3}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>تنسيق الملف</InputLabel>
                  <Select
                    value={importConfig.format}
                    onChange={(e) =>
                      setImportConfig({ ...importConfig, format: e.target.value as any })
                    }
                  >
                    <MenuItem value="excel">Excel</MenuItem>
                    <MenuItem value="csv">CSV</MenuItem>
                    <MenuItem value="json">JSON</MenuItem>
                  </Select>
                </FormControl>

                <TextField
                  fullWidth
                  margin="normal"
                  label="مسار الملف"
                  value={importConfig.source}
                  onChange={(e) =>
                    setImportConfig({ ...importConfig, source: e.target.value })
                  }
                />

                <FormControl fullWidth margin="normal">
                  <InputLabel>معالجة التكرار</InputLabel>
                  <Select
                    value={importConfig.duplicateHandling}
                    onChange={(e) =>
                      setImportConfig({
                        ...importConfig,
                        duplicateHandling: e.target.value as any,
                      })
                    }
                  >
                    <MenuItem value="skip">تخطي المكرر</MenuItem>
                    <MenuItem value="update">تحديث المكرر</MenuItem>
                    <MenuItem value="error">إظهار خطأ</MenuItem>
                  </Select>
                </FormControl>

                <FormControlLabel
                  control={
                    <Switch
                      checked={importConfig.validation}
                      onChange={(e) =>
                        setImportConfig({ ...importConfig, validation: e.target.checked })
                      }
                    />
                  }
                  label="التحقق من صحة البيانات"
                />

                <Box mt={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleImport}
                    disabled={isImporting}
                    startIcon={isImporting ? <CircularProgress size={20} /> : <UploadIcon />}
                  >
                    {isImporting ? 'جاري الاستيراد...' : 'استيراد'}
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* رسائل النتيجة */}
      {result && (
        <Box mt={3}>
          <Alert severity={result.status}>{result.message}</Alert>
        </Box>
      )}
    </Box>
  );
};