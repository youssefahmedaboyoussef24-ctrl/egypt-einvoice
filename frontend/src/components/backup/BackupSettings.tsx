import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Switch,
  FormControlLabel,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Backup as BackupIcon,
  Restore as RestoreIcon,
  Delete as DeleteIcon,
  Schedule as ScheduleIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { BackupConfig, BackupMetadata } from '../../../backend/src/services/backup/AutoBackupService';

interface BackupSettingsProps {
  config: BackupConfig;
  backups: BackupMetadata[];
  onUpdateConfig: (config: Partial<BackupConfig>) => Promise<void>;
  onCreateBackup: () => Promise<void>;
  onRestoreBackup: (backupId: string) => Promise<void>;
  onDeleteBackup: (backupId: string) => Promise<void>;
  onDownloadBackup: (backupId: string) => Promise<void>;
}

export const BackupSettings: React.FC<BackupSettingsProps> = ({
  config,
  backups,
  onUpdateConfig,
  onCreateBackup,
  onRestoreBackup,
  onDeleteBackup,
  onDownloadBackup,
}) => {
  const [localConfig, setLocalConfig] = useState(config);
  const [isRestoring, setIsRestoring] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<string | null>(null);

  const handleConfigChange = async () => {
    await onUpdateConfig(localConfig);
  };

  const handleRestore = async () => {
    if (selectedBackup) {
      try {
        await onRestoreBackup(selectedBackup);
        setIsRestoring(false);
        setSelectedBackup(null);
      } catch (error) {
        // معالجة الخطأ
      }
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString();
  };

  const formatSize = (size: number) => {
    const units = ['B', 'KB', 'MB', 'GB'];
    let value = size;
    let unitIndex = 0;
    while (value > 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }
    return `${value.toFixed(2)} ${units[unitIndex]}`;
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        <BackupIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
        إعدادات النسخ الاحتياطي
      </Typography>

      <Grid container spacing={3}>
        {/* إعدادات النسخ الاحتياطي */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <ScheduleIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                إعدادات النسخ التلقائي
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={localConfig.enabled}
                    onChange={(e) =>
                      setLocalConfig({ ...localConfig, enabled: e.target.checked })
                    }
                  />
                }
                label="تفعيل النسخ الاحتياطي التلقائي"
              />

              <TextField
                fullWidth
                margin="normal"
                label="جدول النسخ الاحتياطي (Cron)"
                value={localConfig.schedule}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, schedule: e.target.value })
                }
                helperText="مثال: 0 0 * * * (كل يوم عند منتصف الليل)"
              />

              <TextField
                fullWidth
                margin="normal"
                label="مسار حفظ النسخ الاحتياطية"
                value={localConfig.location}
                onChange={(e) =>
                  setLocalConfig({ ...localConfig, location: e.target.value })
                }
              />

              <TextField
                fullWidth
                margin="normal"
                type="number"
                label="عدد النسخ الاحتياطية المحتفظ بها"
                value={localConfig.maxBackups}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    maxBackups: parseInt(e.target.value),
                  })
                }
              />

              <TextField
                fullWidth
                margin="normal"
                type="number"
                label="فترة الاحتفاظ (بالأيام)"
                value={localConfig.retentionDays}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    retentionDays: parseInt(e.target.value),
                  })
                }
              />

              <Box mt={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={localConfig.compression}
                      onChange={(e) =>
                        setLocalConfig({
                          ...localConfig,
                          compression: e.target.checked,
                        })
                      }
                    />
                  }
                  label="تفعيل ضغط الملفات"
                />
              </Box>

              <Box mt={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={localConfig.encryption}
                      onChange={(e) =>
                        setLocalConfig({
                          ...localConfig,
                          encryption: e.target.checked,
                        })
                      }
                    />
                  }
                  label="تفعيل التشفير"
                />
              </Box>

              <Box mt={2}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleConfigChange}
                >
                  حفظ الإعدادات
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={onCreateBackup}
                  sx={{ ml: 1 }}
                >
                  إنشاء نسخة احتياطية الآن
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* قائمة النسخ الاحتياطية */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <RestoreIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                النسخ الاحتياطية المتوفرة
              </Typography>

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>التاريخ</TableCell>
                      <TableCell>الحجم</TableCell>
                      <TableCell>الحالة</TableCell>
                      <TableCell>الإجراءات</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {backups.map((backup) => (
                      <TableRow key={backup.id}>
                        <TableCell>{formatDate(backup.timestamp)}</TableCell>
                        <TableCell>{formatSize(backup.size)}</TableCell>
                        <TableCell>
                          <Box>
                            {backup.encrypted && (
                              <Chip
                                label="مشفر"
                                color="primary"
                                size="small"
                                sx={{ mr: 0.5 }}
                              />
                            )}
                            {backup.compressed && (
                              <Chip
                                label="مضغوط"
                                color="secondary"
                                size="small"
                              />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <IconButton
                            color="primary"
                            onClick={() => {
                              setSelectedBackup(backup.id);
                              setIsRestoring(true);
                            }}
                          >
                            <RestoreIcon />
                          </IconButton>
                          <IconButton
                            color="primary"
                            onClick={() => onDownloadBackup(backup.id)}
                          >
                            <DownloadIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => onDeleteBackup(backup.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* مربع حوار التأكيد */}
      <Dialog open={isRestoring} onClose={() => setIsRestoring(false)}>
        <DialogTitle>تأكيد استعادة النسخة الاحتياطية</DialogTitle>
        <DialogContent>
          هل أنت متأكد من استعادة هذه النسخة الاحتياطية؟ سيتم استبدال جميع البيانات
          الحالية.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsRestoring(false)}>إلغاء</Button>
          <Button onClick={handleRestore} color="primary" variant="contained">
            تأكيد الاستعادة
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};