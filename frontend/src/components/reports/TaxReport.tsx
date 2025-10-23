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
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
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
import { DatePicker } from '@mui/x-date-pickers';
import {
  Download as DownloadIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import { format, addMonths, isBefore } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/formatters';

interface TaxReport {
  period: string;
  salesTax: number;
  purchasesTax: number;
  netTax: number;
  taxableAmount: number;
  exemptAmount: number;
  submissionStatus: 'pending' | 'submitted' | 'accepted' | 'rejected';
  dueDate: string;
}

interface TaxReportProps {
  onExport: (format: 'xlsx' | 'pdf') => Promise<void>;
  isLoading?: boolean;
}

export const TaxReport: React.FC<TaxReportProps> = ({ onExport, isLoading }) => {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<'monthly' | 'quarterly'>('monthly');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [reports, setReports] = useState<TaxReport[]>([]);

  // بيانات تجريبية - سيتم استبدالها ببيانات حقيقية من API
  useEffect(() => {
    const mockReports: TaxReport[] = [
      {
        period: '2025-10',
        salesTax: 150000,
        purchasesTax: 80000,
        netTax: 70000,
        taxableAmount: 1000000,
        exemptAmount: 200000,
        submissionStatus: 'submitted',
        dueDate: '2025-11-15',
      },
      {
        period: '2025-09',
        salesTax: 140000,
        purchasesTax: 75000,
        netTax: 65000,
        taxableAmount: 950000,
        exemptAmount: 180000,
        submissionStatus: 'accepted',
        dueDate: '2025-10-15',
      },
      // ... المزيد من البيانات
    ];

    setReports(mockReports);
  }, [period, selectedDate]);

  const handleExport = async (format: 'xlsx' | 'pdf') => {
    await onExport(format);
  };

  const getStatusColor = (status: string): 'success' | 'error' | 'warning' | 'default' => {
    switch (status) {
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getDueDateAlert = (dueDate: string) => {
    const date = new Date(dueDate);
    const today = new Date();
    const daysLeft = Math.ceil((date.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (daysLeft < 0) {
      return (
        <Alert severity="error" icon={<NotificationsIcon />}>
          {t('reports.taxDeadlinePassed', { days: Math.abs(daysLeft) })}
        </Alert>
      );
    }
    if (daysLeft <= 7) {
      return (
        <Alert severity="warning" icon={<NotificationsIcon />}>
          {t('reports.taxDeadlineApproaching', { days: daysLeft })}
        </Alert>
      );
    }
    return null;
  };

  if (isLoading) {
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
            <MenuItem value="monthly">{t('reports.monthly')}</MenuItem>
            <MenuItem value="quarterly">{t('reports.quarterly')}</MenuItem>
          </Select>
        </FormControl>

        <DatePicker
          label={t('reports.periodDate')}
          value={selectedDate}
          onChange={(date) => date && setSelectedDate(date)}
          slotProps={{ textField: { size: 'small' } }}
          views={period === 'monthly' ? ['year', 'month'] : ['year', 'quarter']}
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

      {/* تنبيهات المواعيد */}
      <Box sx={{ mb: 3 }}>
        {reports.map((report) => getDueDateAlert(report.dueDate))}
      </Box>

      {/* إحصائيات الضرائب */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="textSecondary">
              {t('reports.salesTax')}
            </Typography>
            <Typography variant="h4" sx={{ my: 1 }}>
              {formatCurrency(reports[0]?.salesTax || 0)}
            </Typography>
            <Typography variant="body2" color="success.main">
              {t('reports.currentPeriod')}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="textSecondary">
              {t('reports.purchasesTax')}
            </Typography>
            <Typography variant="h4" sx={{ my: 1 }}>
              {formatCurrency(reports[0]?.purchasesTax || 0)}
            </Typography>
            <Typography variant="body2" color="success.main">
              {t('reports.deductible')}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="textSecondary">
              {t('reports.netTax')}
            </Typography>
            <Typography variant="h4" sx={{ my: 1 }}>
              {formatCurrency(reports[0]?.netTax || 0)}
            </Typography>
            <Typography variant="body2" color="error.main">
              {t('reports.payable')}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* الرسم البياني */}
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('reports.taxTrend')}
        </Typography>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer>
            <ComposedChart data={reports}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="period"
                tickFormatter={(date) => format(new Date(date), 'MMM yyyy', { locale: ar })}
              />
              <YAxis />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                labelFormatter={(date) => format(new Date(date), 'MMMM yyyy', { locale: ar })}
              />
              <Legend />
              <Bar
                dataKey="salesTax"
                name={t('reports.salesTax')}
                fill="#8884d8"
                barSize={20}
              />
              <Bar
                dataKey="purchasesTax"
                name={t('reports.purchasesTax')}
                fill="#82ca9d"
                barSize={20}
              />
              <Line
                type="monotone"
                dataKey="netTax"
                name={t('reports.netTax')}
                stroke="#ff7300"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* جدول التقارير */}
      <Paper elevation={3}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('reports.period')}</TableCell>
                <TableCell align="right">{t('reports.taxableAmount')}</TableCell>
                <TableCell align="right">{t('reports.exemptAmount')}</TableCell>
                <TableCell align="right">{t('reports.salesTax')}</TableCell>
                <TableCell align="right">{t('reports.purchasesTax')}</TableCell>
                <TableCell align="right">{t('reports.netTax')}</TableCell>
                <TableCell>{t('reports.status')}</TableCell>
                <TableCell>{t('reports.dueDate')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.period} hover>
                  <TableCell>
                    {format(new Date(report.period), 'MMMM yyyy', { locale: ar })}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(report.taxableAmount)}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(report.exemptAmount)}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(report.salesTax)}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(report.purchasesTax)}
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(report.netTax)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={t(\`reports.status.\${report.submissionStatus}\`)}
                      size="small"
                      color={getStatusColor(report.submissionStatus)}
                    />
                  </TableCell>
                  <TableCell>
                    {format(new Date(report.dueDate), 'yyyy/MM/dd')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};