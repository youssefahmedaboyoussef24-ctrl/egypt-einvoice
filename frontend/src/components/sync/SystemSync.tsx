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
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Sync as SyncIcon,
  PlayArrow as StartIcon,
  Stop as StopIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { SyncTarget } from '../../../backend/src/services/sync/SystemSyncService';

interface SystemSyncProps {
  targets: SyncTarget[];
  onAddTarget: (target: Omit<SyncTarget, 'id'>) => Promise<void>;
  onRemoveTarget: (targetId: string) => Promise<void>;
  onStartSync: (targetId: string) => Promise<void>;
  onStopSync: (targetId: string) => Promise<void>;
  onUpdateTarget: (targetId: string, updates: Partial<SyncTarget>) => Promise<void>;
}

export const SystemSync: React.FC<SystemSyncProps> = ({
  targets,
  onAddTarget,
  onRemoveTarget,
  onStartSync,
  onStopSync,
  onUpdateTarget,
}) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newTarget, setNewTarget] = useState<Partial<SyncTarget>>({
    name: '',
    type: 'remote',
    url: '',
    apiKey: '',
    enabled: true,
    syncInterval: 15,
  });
  const [editingTarget, setEditingTarget] = useState<SyncTarget | null>(null);

  const handleAddTarget = async () => {
    await onAddTarget(newTarget as Omit<SyncTarget, 'id'>);
    setIsAddDialogOpen(false);
    setNewTarget({
      name: '',
      type: 'remote',
      url: '',
      apiKey: '',
      enabled: true,
      syncInterval: 15,
    });
  };

  const handleUpdateTarget = async () => {
    if (editingTarget) {
      await onUpdateTarget(editingTarget.id, editingTarget);
      setEditingTarget(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'syncing':
        return 'info';
      case 'error':
        return 'error';
      default:
        return 'success';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">إدارة المزامنة مع الأنظمة</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setIsAddDialogOpen(true)}
        >
          إضافة نظام جديد
        </Button>
      </Box>

      <Grid container spacing={3}>
        {targets.map((target) => (
          <Grid item xs={12} key={target.id}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h6">{target.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {target.url}
                    </Typography>
                  </Box>
                  <Box>
                    <Chip
                      label={target.status}
                      color={getStatusColor(target.status)}
                      size="small"
                    />
                  </Box>
                </Box>

                <Box mt={2}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={target.enabled}
                            onChange={(e) =>
                              onUpdateTarget(target.id, {
                                enabled: e.target.checked,
                              })
                            }
                          />
                        }
                        label="تفعيل"
                      />
                    </Grid>
                    <Grid item>
                      <IconButton
                        color="primary"
                        onClick={() => target.status === 'idle' ? onStartSync(target.id) : onStopSync(target.id)}
                      >
                        {target.status === 'syncing' ? (
                          <CircularProgress size={24} />
                        ) : target.status === 'idle' ? (
                          <StartIcon />
                        ) : (
                          <StopIcon />
                        )}
                      </IconButton>
                      <IconButton
                        color="primary"
                        onClick={() => setEditingTarget(target)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => onRemoveTarget(target.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Grid>
                  </Grid>
                </Box>

                {target.lastSync && (
                  <Typography variant="caption" display="block" mt={1}>
                    آخر مزامنة: {new Date(target.lastSync).toLocaleString()}
                  </Typography>
                )}

                {target.error && (
                  <Typography variant="caption" color="error" display="block" mt={1}>
                    خطأ: {target.error}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* إضافة نظام جديد */}
      <Dialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)}>
        <DialogTitle>إضافة نظام جديد</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="اسم النظام"
                value={newTarget.name}
                onChange={(e) =>
                  setNewTarget({ ...newTarget, name: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="عنوان URL"
                value={newTarget.url}
                onChange={(e) =>
                  setNewTarget({ ...newTarget, url: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="مفتاح API"
                value={newTarget.apiKey}
                onChange={(e) =>
                  setNewTarget({ ...newTarget, apiKey: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="number"
                label="فترة المزامنة (دقائق)"
                value={newTarget.syncInterval}
                onChange={(e) =>
                  setNewTarget({
                    ...newTarget,
                    syncInterval: parseInt(e.target.value),
                  })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
          <Button onClick={handleAddTarget} variant="contained" color="primary">
            إضافة
          </Button>
        </DialogActions>
      </Dialog>

      {/* تعديل نظام */}
      <Dialog
        open={!!editingTarget}
        onClose={() => setEditingTarget(null)}
      >
        <DialogTitle>تعديل النظام</DialogTitle>
        <DialogContent>
          {editingTarget && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="اسم النظام"
                  value={editingTarget.name}
                  onChange={(e) =>
                    setEditingTarget({
                      ...editingTarget,
                      name: e.target.value,
                    })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="عنوان URL"
                  value={editingTarget.url}
                  onChange={(e) =>
                    setEditingTarget({
                      ...editingTarget,
                      url: e.target.value,
                    })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="مفتاح API"
                  value={editingTarget.apiKey}
                  onChange={(e) =>
                    setEditingTarget({
                      ...editingTarget,
                      apiKey: e.target.value,
                    })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="number"
                  label="فترة المزامنة (دقائق)"
                  value={editingTarget.syncInterval}
                  onChange={(e) =>
                    setEditingTarget({
                      ...editingTarget,
                      syncInterval: parseInt(e.target.value),
                    })
                  }
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingTarget(null)}>إلغاء</Button>
          <Button onClick={handleUpdateTarget} variant="contained" color="primary">
            حفظ التغييرات
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};