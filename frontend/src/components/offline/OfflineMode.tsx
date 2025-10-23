import React, { useEffect, useState, useCallback } from 'react';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  CircularProgress,
  useTheme,
} from '@mui/material';
import {
  Cloud as CloudIcon,
  CloudOff as CloudOffIcon,
  Sync as SyncIcon,
} from '@mui/icons-material';

interface OfflineModeProps {
  onSync?: () => Promise<void>;
  lastSyncTime?: Date;
  pendingChanges?: number;
}

export const OfflineMode: React.FC<OfflineModeProps> = ({
  onSync,
  lastSyncTime,
  pendingChanges = 0,
}) => {
  const { online } = useDeviceDetection();
  const theme = useTheme();
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // مزامنة البيانات
  const handleSync = useCallback(async () => {
    if (!onSync) return;

    setIsSyncing(true);
    setError(null);
    try {
      await onSync();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSyncing(false);
    }
  }, [onSync]);

  // مزامنة تلقائية عند استعادة الاتصال
  useEffect(() => {
    if (online && pendingChanges > 0 && onSync) {
      handleSync();
    }
  }, [online, pendingChanges, onSync, handleSync]);

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: online ? 'background.paper' : 'action.hover',
      }}
    >
      <Grid container spacing={2} alignItems="center">
        <Grid item>
          {online ? (
            <CloudIcon color="primary" sx={{ fontSize: 40 }} />
          ) : (
            <CloudOffIcon color="error" sx={{ fontSize: 40 }} />
          )}
        </Grid>
        <Grid item xs>
          <Typography variant="h6" gutterBottom>
            {online ? 'متصل بالإنترنت' : 'وضع عدم الاتصال'}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {online
              ? 'جميع البيانات محدثة ومتزامنة'
              : 'يمكنك العمل بدون اتصال وستتم المزامنة عند استعادة الاتصال'}
          </Typography>
          {lastSyncTime && (
            <Typography variant="caption" display="block" color="textSecondary">
              آخر مزامنة: {lastSyncTime.toLocaleString()}
            </Typography>
          )}
          {pendingChanges > 0 && (
            <Typography
              variant="caption"
              display="block"
              color="warning.main"
              sx={{ mt: 1 }}
            >
              {pendingChanges} تغييرات في انتظار المزامنة
            </Typography>
          )}
          {error && (
            <Typography
              variant="caption"
              display="block"
              color="error"
              sx={{ mt: 1 }}
            >
              خطأ في المزامنة: {error}
            </Typography>
          )}
        </Grid>
        {onSync && (
          <Grid item>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSync}
              disabled={!online || isSyncing}
              startIcon={isSyncing ? <CircularProgress size={20} /> : <SyncIcon />}
            >
              {isSyncing ? 'جاري المزامنة...' : 'مزامنة الآن'}
            </Button>
          </Grid>
        )}
      </Grid>
    </Paper>
  );
};