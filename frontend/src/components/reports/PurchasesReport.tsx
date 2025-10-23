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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
} from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  TreeMap,
  Treemap,
} from 'recharts';
import { DatePicker } from '@mui/x-date-pickers';
import { Download as DownloadIcon } from '@mui/icons-material';
import { formatCurrency } from '../../utils/formatters';
import { useTranslation } from 'react-i18next';

interface VendorAnalysis {
  id: string;
  name: string;
  totalPurchases: number;
  invoiceCount: number;
  averageValue: number;
  categories: {
    category: string;
    amount: number;
  }[];
}

interface PurchasesReportProps {
  onExport: (format: 'xlsx' | 'pdf') => Promise<void>;
  isLoading?: boolean;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const PurchasesReport: React.FC<PurchasesReportProps> = ({ onExport, isLoading }) => {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [dateRange, setDateRange] = useState<{
    start: Date;
    end: Date;
  }>({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1)),
    end: new Date(),
  });

  const [vendorsData, setVendorsData] = useState<VendorAnalysis[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // بيانات تجريبية - سيتم استبدالها ببيانات حقيقية من API
  useEffect(() => {
    const mockVendorsData: VendorAnalysis[] = [
      {
        id: '1',
        name: 'شركة الأمل للتجارة',
        totalPurchases: 850000,
        invoiceCount: 32,
        averageValue: 26562.5,
        categories: [
          { category: 'مواد خام', amount: 400000 },
          { category: 'معدات', amount: 300000 },
          { category: 'خدمات', amount: 150000 },
        ],
      },
      // ... المزيد من البيانات
    ];

    setVendorsData(mockVendorsData);
  }, [period, dateRange]);

  const handleExport = async (format: 'xlsx' | 'pdf') => {
    await onExport(format);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // تحويل البيانات للرسم البياني الدائري
  const pieChartData = vendorsData
    .slice(0, 5)
    .map((vendor) => ({
      name: vendor.name,
      value: vendor.totalPurchases,
    }));

  // تحويل البيانات لخريطة الشجرة
  const treeMapData = vendorsData.reduce<any[]>((acc, vendor) => {
    return [
      ...acc,
      ...vendor.categories.map((cat) => ({
        name: \`\${vendor.name} - \${cat.category}\`,
        size: cat.amount,
        vendor: vendor.name,
        category: cat.category,
      })),
    ];
  }, []);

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
            <MenuItem value="yearly">{t('reports.yearly')}</MenuItem>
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

      {/* الرسوم البيانية */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('reports.topVendors')}
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('reports.purchasesByCategory')}
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer>
                <Treemap
                  data={treeMapData}
                  dataKey="size"
                  aspectRatio={4 / 3}
                  stroke="#fff"
                >
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    content={({ payload }) => {
                      if (!payload?.[0]) return null;
                      const data = payload[0].payload;
                      return (
                        <Box sx={{ bgcolor: 'background.paper', p: 1, border: 1, borderColor: 'divider' }}>
                          <Typography variant="body2">{data.vendor}</Typography>
                          <Typography variant="body2">{data.category}</Typography>
                          <Typography variant="body2">
                            {formatCurrency(data.size)}
                          </Typography>
                        </Box>
                      );
                    }}
                  />
                </Treemap>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* جدول الموردين */}
      <Paper elevation={3}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('reports.vendorName')}</TableCell>
                <TableCell align="right">{t('reports.totalPurchases')}</TableCell>
                <TableCell align="right">{t('reports.invoiceCount')}</TableCell>
                <TableCell align="right">{t('reports.averageValue')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vendorsData
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((vendor) => (
                  <TableRow key={vendor.id} hover>
                    <TableCell>{vendor.name}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(vendor.totalPurchases)}
                    </TableCell>
                    <TableCell align="right">{vendor.invoiceCount}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(vendor.averageValue)}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={vendorsData.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage={t('common.rowsPerPage')}
        />
      </Paper>
    </Box>
  );
};