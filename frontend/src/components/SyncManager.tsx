import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Alert,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Sync as SyncIcon,
  PlayArrow as StartIcon,
  Stop as StopIcon,
  Settings as SettingsIcon,
  History as HistoryIcon
} from '@mui/icons-material';
import { SyncProgress } from '../../services/syncService';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

interface SyncManagerProps {
  onStartSync: () => Promise<void>;
  onStopSync: () => void;
  onScheduleSync: (schedule: string) => void;
  isRunning: boolean;
  lastSyncTime?: Date;
  progress?: SyncProgress;
}

/**
 * مكون لإدارة وعرض حالة المزامنة
 */
export const SyncManager: React.FC<SyncManagerProps> = ({
  onStartSync,
  onStopSync,
  onScheduleSync,
  isRunning,
  lastSyncTime,
  progress
}) => {
  const [schedule, setSchedule] = useState('0 */2 * * *');
  const [showScheduler, setShowScheduler] = useState(false);
  const [error, setError] = useState<string>();

  // معالجة بدء المزامنة
  const handleStartSync = async () => {
    try {
      setError(undefined);
      await onStartSync();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // حساب التقدم
  const calculateProgress = () => {
    if (!progress || progress.totalItems === 0) return 0;
    return Math.round((progress.processedItems / progress.totalItems) * 100);
  };

  return (
    <Paper elevation={3} sx={{ p: 3, my: 2 }}>
      {/* عنوان وحالة المزامنة */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" display="flex" alignItems="center">
          <SyncIcon sx={{ mr: 1 }} />
          مزامنة البيانات
          {isRunning && (
            <Chip
              label="جارٍ المزامنة"
              color="primary"
              size="small"
              sx={{ ml: 2 }}
            />
          )}
        </Typography>
        <Box>
          {lastSyncTime && (
            <Tooltip title={lastSyncTime.toLocaleString('ar-EG')}>
              <Typography variant="body2" color="text.secondary" display="flex" alignItems="center">
                <HistoryIcon sx={{ mr: 0.5, fontSize: '1rem' }} />
                آخر مزامنة: {formatDistanceToNow(lastSyncTime, { locale: ar, addSuffix: true })}
              </Typography>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* شريط التقدم */}
      {isRunning && progress && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {progress.currentOperation}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {progress.processedItems} / {progress.totalItems}
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={calculateProgress()} 
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
      )}

      {/* أزرار التحكم */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Button
          variant="contained"
          color={isRunning ? "error" : "primary"}
          startIcon={isRunning ? <StopIcon /> : <StartIcon />}
          onClick={isRunning ? onStopSync : handleStartSync}
        >
          {isRunning ? 'إيقاف المزامنة' : 'بدء المزامنة'}
        </Button>
        <Button
          variant="outlined"
          startIcon={<SettingsIcon />}
          onClick={() => setShowScheduler(!showScheduler)}
        >
          جدولة المزامنة
        </Button>
      </Box>

      {/* إعدادات الجدولة */}
      {showScheduler && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            جدولة المزامنة التلقائية
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <TextField
              size="small"
              label="تعبير Cron"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              helperText="مثال: 0 */2 * * * (كل ساعتين)"
              sx={{ flexGrow: 1 }}
            />
            <Button
              variant="contained"
              onClick={() => onScheduleSync(schedule)}
            >
              تطبيق
            </Button>
          </Box>
        </Box>
      )}

      {/* عرض الأخطاء */}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Paper>
  );
};