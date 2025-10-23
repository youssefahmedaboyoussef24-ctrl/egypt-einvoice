import React from 'react';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Switch,
  FormControlLabel,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Laptop as LaptopIcon,
  TabletMac as TabletIcon,
  PhoneAndroid as PhoneIcon,
  ScreenRotation as RotationIcon,
  TouchApp as TouchIcon,
  Memory as MemoryIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';

interface DeviceSettingsProps {
  onEnableOfflineMode?: (enabled: boolean) => void;
  offlineModeEnabled?: boolean;
  onEnableHighPerformance?: (enabled: boolean) => void;
  highPerformanceEnabled?: boolean;
}

export const DeviceSettings: React.FC<DeviceSettingsProps> = ({
  onEnableOfflineMode = () => {},
  offlineModeEnabled = false,
  onEnableHighPerformance = () => {},
  highPerformanceEnabled = false,
}) => {
  const deviceInfo = useDeviceDetection();
  const theme = useTheme();

  // اختيار أيقونة الجهاز المناسبة
  const getDeviceIcon = () => {
    switch (deviceInfo.type) {
      case 'mobile':
        return <PhoneIcon sx={{ fontSize: 40 }} />;
      case 'tablet':
        return <TabletIcon sx={{ fontSize: 40 }} />;
      default:
        return <LaptopIcon sx={{ fontSize: 40 }} />;
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 3 }}>
      <Grid container spacing={3}>
        {/* معلومات الجهاز */}
        <Grid item xs={12}>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            {getDeviceIcon()}
            <Typography variant="h6">
              معلومات الجهاز ({deviceInfo.type})
            </Typography>
          </Box>
          <Divider />
        </Grid>

        {/* مواصفات الجهاز */}
        <Grid item xs={12} sm={6}>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              <RotationIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
              الاتجاه: {deviceInfo.orientation === 'portrait' ? 'عمودي' : 'أفقي'}
            </Typography>
            <Typography variant="subtitle1" gutterBottom>
              <TouchIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
              شاشة لمس: {deviceInfo.touchEnabled ? 'متوفرة' : 'غير متوفرة'}
            </Typography>
            {deviceInfo.deviceMemory && (
              <Typography variant="subtitle1" gutterBottom>
                <MemoryIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                ذاكرة الجهاز: {deviceInfo.deviceMemory} GB
              </Typography>
            )}
            {deviceInfo.hardwareConcurrency && (
              <Typography variant="subtitle1" gutterBottom>
                <SpeedIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                عدد النواة: {deviceInfo.hardwareConcurrency}
              </Typography>
            )}
          </Box>
        </Grid>

        {/* إعدادات الجهاز */}
        <Grid item xs={12} sm={6}>
          <Box>
            <FormControlLabel
              control={
                <Switch
                  checked={offlineModeEnabled}
                  onChange={(e) => onEnableOfflineMode(e.target.checked)}
                  color="primary"
                />
              }
              label="تمكين وضع عدم الاتصال"
            />
            <Typography variant="caption" display="block" color="textSecondary">
              العمل بدون اتصال بالإنترنت ومزامنة البيانات لاحقاً
            </Typography>

            <Box mt={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={highPerformanceEnabled}
                    onChange={(e) => onEnableHighPerformance(e.target.checked)}
                    color="primary"
                  />
                }
                label="وضع الأداء العالي"
              />
              <Typography variant="caption" display="block" color="textSecondary">
                تحسين الأداء على حساب استهلاك البطارية
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* معلومات الشاشة */}
        <Grid item xs={12}>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" color="textSecondary">
            أبعاد الشاشة: {deviceInfo.screenSize.width} × {deviceInfo.screenSize.height}
          </Typography>
          {deviceInfo.networkType && (
            <Typography variant="subtitle2" color="textSecondary">
              نوع الشبكة: {deviceInfo.networkType}
            </Typography>
          )}
        </Grid>
      </Grid>
    </Paper>
  );
};