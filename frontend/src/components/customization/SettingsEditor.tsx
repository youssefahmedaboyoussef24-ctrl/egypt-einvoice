import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Divider,
  Switch,
  FormControlLabel,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Code as CodeIcon,
} from '@mui/icons-material';

interface DashboardSettings {
  showWelcomeMessage: boolean;
  defaultDateRange: string;
  refreshInterval: number;
  chartType: string;
  compactView: boolean;
}

interface StatisticsSettings {
  showTotals: boolean;
  showCharts: boolean;
  showTrends: boolean;
  aggregationType: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  notifyOnSubmission: boolean;
  notifyOnRejection: boolean;
  notifyBeforeDeadline: boolean;
  deadlineThreshold: number;
}

interface ExportSettings {
  defaultFormat: string;
  includeHeaders: boolean;
  dateFormat: string;
  numberFormat: string;
  language: string;
}

interface LayoutSettings {
  sidebarCollapsed: boolean;
  denseMode: boolean;
  showBreadcrumbs: boolean;
  showSearchBar: boolean;
}

interface UserSettings {
  dashboard: DashboardSettings;
  statistics: StatisticsSettings;
  notifications: NotificationSettings;
  export: ExportSettings;
  layout: LayoutSettings;
}

interface SettingsEditorProps {
  settings: UserSettings;
  onSave: (settings: UserSettings) => void;
  onReset: () => void;
}

export const SettingsEditor: React.FC<SettingsEditorProps> = ({
  settings,
  onSave,
  onReset,
}) => {
  const [currentSettings, setCurrentSettings] = useState<UserSettings>(settings);
  const [showJson, setShowJson] = useState(false);

  const handleChange = (section: keyof UserSettings, key: string, value: any) => {
    setCurrentSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  };

  const handleSave = () => {
    onSave(currentSettings);
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Tooltip title="عرض JSON">
          <IconButton onClick={() => setShowJson(!showJson)}>
            <CodeIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="إعادة تعيين">
          <IconButton onClick={onReset} color="warning">
            <RefreshIcon />
          </IconButton>
        </Tooltip>
        <Button
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
          onClick={handleSave}
        >
          حفظ الإعدادات
        </Button>
      </Box>

      {showJson ? (
        <Paper elevation={2} sx={{ p: 2 }}>
          <TextField
            fullWidth
            multiline
            rows={20}
            value={JSON.stringify(currentSettings, null, 2)}
            InputProps={{
              readOnly: true,
              sx: { fontFamily: 'monospace' },
            }}
          />
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {/* إعدادات لوحة المعلومات */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                لوحة المعلومات
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.dashboard.showWelcomeMessage}
                        onChange={(e) =>
                          handleChange('dashboard', 'showWelcomeMessage', e.target.checked)
                        }
                      />
                    }
                    label="عرض رسالة الترحيب"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="نطاق التاريخ الافتراضي"
                    value={currentSettings.dashboard.defaultDateRange}
                    onChange={(e) =>
                      handleChange('dashboard', 'defaultDateRange', e.target.value)
                    }
                    SelectProps={{
                      native: true,
                    }}
                  >
                    <option value="today">اليوم</option>
                    <option value="week">الأسبوع</option>
                    <option value="month">الشهر</option>
                    <option value="year">السنة</option>
                  </TextField>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* إعدادات الإحصائيات */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                الإحصائيات
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.statistics.showTotals}
                        onChange={(e) =>
                          handleChange('statistics', 'showTotals', e.target.checked)
                        }
                      />
                    }
                    label="عرض المجاميع"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.statistics.showCharts}
                        onChange={(e) =>
                          handleChange('statistics', 'showCharts', e.target.checked)
                        }
                      />
                    }
                    label="عرض الرسوم البيانية"
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* إعدادات الإشعارات */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                الإشعارات
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.notifications.emailNotifications}
                        onChange={(e) =>
                          handleChange('notifications', 'emailNotifications', e.target.checked)
                        }
                      />
                    }
                    label="إشعارات البريد الإلكتروني"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.notifications.pushNotifications}
                        onChange={(e) =>
                          handleChange('notifications', 'pushNotifications', e.target.checked)
                        }
                      />
                    }
                    label="الإشعارات المنبثقة"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="مدة التنبيه قبل الموعد النهائي (بالأيام)"
                    value={currentSettings.notifications.deadlineThreshold}
                    onChange={(e) =>
                      handleChange('notifications', 'deadlineThreshold', Number(e.target.value))
                    }
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* إعدادات التصدير */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                التصدير
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="الصيغة الافتراضية"
                    value={currentSettings.export.defaultFormat}
                    onChange={(e) =>
                      handleChange('export', 'defaultFormat', e.target.value)
                    }
                    SelectProps={{
                      native: true,
                    }}
                  >
                    <option value="xlsx">Excel</option>
                    <option value="pdf">PDF</option>
                    <option value="csv">CSV</option>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.export.includeHeaders}
                        onChange={(e) =>
                          handleChange('export', 'includeHeaders', e.target.checked)
                        }
                      />
                    }
                    label="تضمين الترويسة"
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* إعدادات التخطيط */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                التخطيط
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.layout.sidebarCollapsed}
                        onChange={(e) =>
                          handleChange('layout', 'sidebarCollapsed', e.target.checked)
                        }
                      />
                    }
                    label="القائمة الجانبية مطوية"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.layout.denseMode}
                        onChange={(e) =>
                          handleChange('layout', 'denseMode', e.target.checked)
                        }
                      />
                    }
                    label="وضع مضغوط"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.layout.showBreadcrumbs}
                        onChange={(e) =>
                          handleChange('layout', 'showBreadcrumbs', e.target.checked)
                        }
                      />
                    }
                    label="عرض مسار التنقل"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentSettings.layout.showSearchBar}
                        onChange={(e) =>
                          handleChange('layout', 'showSearchBar', e.target.checked)
                        }
                      />
                    }
                    label="عرض شريط البحث"
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};