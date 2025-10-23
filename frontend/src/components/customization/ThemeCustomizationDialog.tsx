import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  TextField,
  Tabs,
  Tab,
  Grid,
  Typography,
  IconButton,
  Tooltip,
  InputAdornment,
} from '@mui/material';
import { ColorPicker } from '../ColorPicker';
import {
  Palette as PaletteIcon,
  TextFields as TextFieldsIcon,
  Spacing as SpacingIcon,
  BorderOuter as BorderOuterIcon,
  Refresh as RefreshIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { useThemeCustomization } from '../../theme/ThemeCustomizationProvider';
import type { CustomThemeOptions } from '../../theme/themeCreator';

interface ThemeCustomizationDialogProps {
  open: boolean;
  onClose: () => void;
}

export const ThemeCustomizationDialog: React.FC<ThemeCustomizationDialogProps> = ({
  open,
  onClose,
}) => {
  const {
    currentTheme,
    getThemeOptions,
    customizeTheme,
    addCustomTheme,
  } = useThemeCustomization();

  const [activeTab, setActiveTab] = useState(0);
  const [themeName, setThemeName] = useState('');
  const [themeOptions, setThemeOptions] = useState<CustomThemeOptions>(
    () => getThemeOptions(currentTheme) || {}
  );

  const handleTabChange = (event: React.SyntheEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleColorChange = (colorKey: keyof CustomThemeOptions['palette']) => (color: string) => {
    setThemeOptions((prev) => ({
      ...prev,
      palette: {
        ...prev.palette,
        [colorKey]: color,
      },
    }));
  };

  const handleTypographyChange = (key: keyof Required<CustomThemeOptions>['typography']) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value;
    setThemeOptions((prev) => ({
      ...prev,
      typography: {
        ...prev.typography,
        [key]: key === 'fontSize' ? Number(value) : value,
      },
    }));
  };

  const handleSpacingChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setThemeOptions((prev) => ({
      ...prev,
      spacing: Number(event.target.value),
    }));
  };

  const handleBorderRadiusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setThemeOptions((prev) => ({
      ...prev,
      borderRadius: Number(event.target.value),
    }));
  };

  const handleReset = () => {
    const defaultOptions = getThemeOptions(currentTheme);
    setThemeOptions(defaultOptions || {});
  };

  const handleSave = () => {
    if (themeName) {
      addCustomTheme(themeName, {
        name: themeName,
        ...themeOptions,
      });
    } else {
      customizeTheme(themeOptions);
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        elevation: 3,
        sx: { borderRadius: 2 },
      }}
    >
      <DialogTitle>تخصيص المظهر</DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="اسم السمة المخصصة (اختياري)"
            value={themeName}
            onChange={(e) => setThemeName(e.target.value)}
            helperText="اترك الحقل فارغاً لتعديل السمة الحالية"
          />
        </Box>

        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab icon={<PaletteIcon />} label="الألوان" />
          <Tab icon={<TextFieldsIcon />} label="الخطوط" />
          <Tab icon={<SpacingIcon />} label="المسافات" />
        </Tabs>

        <Box sx={{ mt: 2 }}>
          {activeTab === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" gutterBottom>
                  الألوان الرئيسية
                </Typography>
                <ColorPicker
                  label="اللون الأساسي"
                  color={themeOptions.palette?.primary || ''}
                  onChange={handleColorChange('primary')}
                />
                <ColorPicker
                  label="اللون الثانوي"
                  color={themeOptions.palette?.secondary || ''}
                  onChange={handleColorChange('secondary')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" gutterBottom>
                  ألوان الخلفية
                </Typography>
                <ColorPicker
                  label="الخلفية"
                  color={themeOptions.palette?.background || ''}
                  onChange={handleColorChange('background')}
                />
                <ColorPicker
                  label="السطح"
                  color={themeOptions.palette?.surface || ''}
                  onChange={handleColorChange('surface')}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  ألوان الحالة
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <ColorPicker
                      label="خطأ"
                      color={themeOptions.palette?.error || ''}
                      onChange={handleColorChange('error')}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <ColorPicker
                      label="تحذير"
                      color={themeOptions.palette?.warning || ''}
                      onChange={handleColorChange('warning')}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <ColorPicker
                      label="نجاح"
                      color={themeOptions.palette?.success || ''}
                      onChange={handleColorChange('success')}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <ColorPicker
                      label="معلومات"
                      color={themeOptions.palette?.info || ''}
                      onChange={handleColorChange('info')}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          )}

          {activeTab === 1 && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="نوع الخط"
                  value={themeOptions.typography?.fontFamily || ''}
                  onChange={handleTypographyChange('fontFamily')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="حجم الخط الأساسي"
                  value={themeOptions.typography?.fontSize || ''}
                  onChange={handleTypographyChange('fontSize')}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">px</InputAdornment>,
                  }}
                />
              </Grid>
            </Grid>
          )}

          {activeTab === 2 && (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="المسافة الأساسية"
                  value={themeOptions.spacing || ''}
                  onChange={handleSpacingChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">px</InputAdornment>,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="نصف قطر الحواف"
                  value={themeOptions.borderRadius || ''}
                  onChange={handleBorderRadiusChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">px</InputAdornment>,
                  }}
                />
              </Grid>
            </Grid>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="inherit">
          إلغاء
        </Button>
        <Tooltip title="إعادة تعيين">
          <IconButton onClick={handleReset} color="warning">
            <RefreshIcon />
          </IconButton>
        </Tooltip>
        <Button
          onClick={handleSave}
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
        >
          حفظ
        </Button>
      </DialogActions>
    </Dialog>
  );
};