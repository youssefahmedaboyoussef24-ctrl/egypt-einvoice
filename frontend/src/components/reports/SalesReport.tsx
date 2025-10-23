import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Line,
  ComposedChart,
} from 'recharts';
import { Download as DownloadIcon } from '@mui/icons-material';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/formatters';

interface SalesData {
  date: string;
  totalSales: number;
  totalTax: number;
  invoiceCount: number;
  averageValue: number;
}

interface PeriodComparison {
  currentPeriod: SalesData[];
  previousPeriod: SalesData[];
  percentageChange: {
    totalSales: number;
    invoiceCount: number;
    averageValue: number;
  };
}

interface SalesReportProps {
  onExport: (format: 'xlsx' | 'pdf') => Promise<void>;
  isLoading?: boolean;
}

export const SalesReport: React.FC<SalesReportProps> = ({ onExport, isLoading }) => {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [dateRange, setDateRange] = useState<{
    start: Date;
    end: Date;
  }>({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1)),
    end: new Date(),
  });

  const [salesData, setSalesData] = useState<PeriodComparison | null>(null);

  // بيانات تجريبية - سيتم استبدالها ببيانات حقيقية من API
  const mockData: PeriodComparison = {
    currentPeriod: [
      { date: '2025-10-01', totalSales: 150000, totalTax: 15000, invoiceCount: 45, averageValue: 3333.33 },
      { date: '2025-10-02', totalSales: 180000, totalTax: 18000, invoiceCount: 52, averageValue: 3461.54 },
      // ... المزيد من البيانات
    ],
    previousPeriod: [
      { date: '2025-09-01', totalSales: 120000, totalTax: 12000, invoiceCount: 40, averageValue: 3000 },
      { date: '2025-09-02', totalSales: 140000, totalTax: 14000, invoiceCount: 48, averageValue: 2916.67 },
      // ... المزيد من البيانات
    ],
    percentageChange: {
      totalSales: 25,
      invoiceCount: 15,
      averageValue: 8.7,
    },
  };

  useEffect(() => {
    // محاكاة تحميل البيانات
    setSalesData(mockData);
  }, [period, dateRange]);

  const handleExport = async (format: 'xlsx' | 'pdf') => {
    await onExport(format);
  };

  const StatCard = ({ title, value, change }: { title: string; value: string; change: number }) => (
    <Paper elevation={2} sx={{ p: 2 }}>
      <Typography variant="subtitle2" color="textSecondary">
        {title}
      </Typography>
      <Typography variant="h4" sx={{ my: 1 }}>
        {value}
      </Typography>
      <Typography
        variant="body2"
        color={change >= 0 ? 'success.main' : 'error.main'}
        sx={{ display: 'flex', alignItems: 'center' }}
      >
        {change >= 0 ? '▲' : '▼'} {Math.abs(change)}%
      </Typography>
    </Paper>
  );

  if (isLoading || !salesData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* شريط التحكم */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>{t('reports.period')}</InputLabel>
          <Select
            value={period}
            label={t('reports.period')}
            onChange={(e) => setPeriod(e.target.value as any)}
          >
            <MenuItem value="daily">{t('reports.daily')}</MenuItem>
            <MenuItem value="weekly">{t('reports.weekly')}</MenuItem>
            <MenuItem value="monthly">{t('reports.monthly')}</MenuItem>
          </Select>
        </FormControl>

        <DatePicker
          label={t('reports.startDate')}
          value={dateRange.start}
          onChange={(date) => date && setDateRange({ ...dateRange, start: date })}
          slotProps={{ textField: { size: 'small' } }}
        />

        <DatePicker
          label={t('reports.endDate')}
          value={dateRange.end}
          onChange={(date) => date && setDateRange({ ...dateRange, end: date })}
          slotProps={{ textField: { size: 'small' } }}
        />

        <Button
          startIcon={<DownloadIcon />}
          onClick={() => handleExport('xlsx')}
          variant="outlined"
          size="small"
        >
          {t('reports.exportExcel')}
        </Button>

        <Button
          startIcon={<DownloadIcon />}
          onClick={() => handleExport('pdf')}
          variant="outlined"
          size="small"
        >
          {t('reports.exportPdf')}
        </Button>
      </Box>

      {/* بطاقات الإحصائيات */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <StatCard
            title={t('reports.totalSales')}
            value={formatCurrency(salesData.currentPeriod.reduce((sum, day) => sum + day.totalSales, 0))}
            change={salesData.percentageChange.totalSales}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title={t('reports.invoiceCount')}
            value={salesData.currentPeriod.reduce((sum, day) => sum + day.invoiceCount, 0).toString()}
            change={salesData.percentageChange.invoiceCount}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title={t('reports.averageValue')}
            value={formatCurrency(
              salesData.currentPeriod.reduce((sum, day) => sum + day.averageValue, 0) /
                salesData.currentPeriod.length
            )}
            change={salesData.percentageChange.averageValue}
          />
        </Grid>
      </Grid>

      {/* الرسم البياني */}
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('reports.salesTrend')}
        </Typography>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer>
            <ComposedChart
              data={salesData.currentPeriod}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(date) => format(new Date(date), 'MMM d', { locale: ar })}
              />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip
                formatter={(value: number, name: string) =>
                  name === 'invoiceCount'
                    ? [value, t('reports.invoices')]
                    : [formatCurrency(value), t('reports.amount')]
                }
                labelFormatter={(date) => format(new Date(date), 'yyyy/MM/dd')}
              />
              <Legend />
              <Bar
                yAxisId="left"
                dataKey="totalSales"
                name={t('reports.sales')}
                fill="#8884d8"
                barSize={20}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="invoiceCount"
                name={t('reports.invoiceCount')}
                stroke="#82ca9d"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
    </Box>
  );
};