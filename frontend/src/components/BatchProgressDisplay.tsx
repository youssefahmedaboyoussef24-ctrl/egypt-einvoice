import React, { useState, useEffect } from 'react';
import { BatchProgress } from '../../services/batchProcessor';
import { CircularProgress, LinearProgress, Paper, Typography, Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';

interface BatchProgressProps {
  progress: BatchProgress;
}

/**
 * مكون لعرض تقدم معالجة الفواتير المجمعة
 */
export const BatchProgressDisplay: React.FC<BatchProgressProps> = ({ progress }) => {
  const theme = useTheme();
  const [showDetails, setShowDetails] = useState(false);

  // حساب نسبة التقدم
  const progressPercentage = Math.round((progress.processed / progress.total) * 100);
  const successRate = Math.round((progress.successful / progress.processed) * 100) || 0;

  // تحديد لون التقدم بناءً على معدل النجاح
  const getProgressColor = () => {
    if (successRate >= 90) return theme.palette.success.main;
    if (successRate >= 70) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  return (
    <Paper elevation={3} sx={{ p: 3, my: 2 }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          معالجة الفواتير المجمعة
        </Typography>
        
        {/* شريط التقدم الرئيسي */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Box sx={{ width: '100%', mr: 1 }}>
            <LinearProgress 
              variant="determinate" 
              value={progressPercentage}
              sx={{ 
                height: 10, 
                borderRadius: 5,
                '& .MuiLinearProgress-bar': {
                  backgroundColor: getProgressColor()
                }
              }}
            />
          </Box>
          <Box sx={{ minWidth: 35 }}>
            <Typography variant="body2" color="text.secondary">
              {`${progressPercentage}%`}
            </Typography>
          </Box>
        </Box>

        {/* إحصائيات المعالجة */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Typography color="text.secondary">
            تمت المعالجة: {progress.processed} من {progress.total}
          </Typography>
          <Typography color="success.main">
            ناجح: {progress.successful}
          </Typography>
          <Typography color="error.main">
            فشل: {progress.failed}
          </Typography>
        </Box>

        {/* معلومات الفاتورة الحالية */}
        {progress.currentItem && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            جاري معالجة: {progress.currentItem}
          </Typography>
        )}

        {/* عرض الأخطاء */}
        {progress.errors.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography 
              variant="subtitle2" 
              color="error"
              sx={{ cursor: 'pointer' }}
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? 'إخفاء الأخطاء' : 'عرض الأخطاء'} ({progress.errors.length})
            </Typography>
            {showDetails && (
              <Box sx={{ 
                mt: 1, 
                maxHeight: 200, 
                overflowY: 'auto',
                backgroundColor: theme.palette.grey[100],
                p: 2,
                borderRadius: 1
              }}>
                {progress.errors.map((error, index) => (
                  <Typography key={index} variant="body2" color="error" sx={{ mb: 0.5 }}>
                    {error.id}: {error.error}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>
        )}

        {/* مؤشر المعالجة النشطة */}
        {progress.processed < progress.total && (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
            <CircularProgress size={20} sx={{ mr: 1 }} />
            <Typography variant="body2" color="text.secondary">
              جاري المعالجة...
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );
};