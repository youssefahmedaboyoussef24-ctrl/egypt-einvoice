import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography,
  IconButton,
  Collapse,
  OutlinedInput,
  InputAdornment,
  Tooltip
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  Download as DownloadIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers';
import { SearchFilters } from '../../services/searchService';

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void;
  onExport: () => void;
  isLoading?: boolean;
  documentTypes: string[];
  statuses: string[];
  taxTypes: string[];
  activityCodes: string[];
}

/**
 * مكون البحث المتقدم
 */
export const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  onSearch,
  onExport,
  isLoading,
  documentTypes,
  statuses,
  taxTypes,
  activityCodes
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    keyword: '',
    dateRange: 'month',
    page: 1,
    pageSize: 20
  });

  // معالجة تغيير الفلاتر
  const handleFilterChange = (field: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1 // إعادة تعيين رقم الصفحة عند تغيير الفلاتر
    }));
  };

  // تنفيذ البحث
  const handleSearch = () => {
    onSearch(filters);
  };

  // مسح الفلاتر
  const handleClear = () => {
    setFilters({
      keyword: '',
      dateRange: 'month',
      page: 1,
      pageSize: 20
    });
  };

  return (
    <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
      {/* شريط البحث الرئيسي */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          fullWidth
          label="بحث"
          value={filters.keyword}
          onChange={(e) => handleFilterChange('keyword', e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
        />
        <Button
          variant="contained"
          onClick={handleSearch}
          disabled={isLoading}
          startIcon={<SearchIcon />}
        >
          بحث
        </Button>
        <Button
          color="primary"
          onClick={() => setShowFilters(!showFilters)}
          startIcon={<FilterIcon />}
        >
          فلاتر متقدمة
        </Button>
      </Box>

      {/* الفلاتر المتقدمة */}
      <Collapse in={showFilters}>
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {/* فلاتر التاريخ */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>نطاق التاريخ</InputLabel>
              <Select
                value={filters.dateRange}
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
              >
                <MenuItem value="today">اليوم</MenuItem>
                <MenuItem value="week">آخر أسبوع</MenuItem>
                <MenuItem value="month">آخر شهر</MenuItem>
                <MenuItem value="year">آخر سنة</MenuItem>
                <MenuItem value="custom">مخصص</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* تاريخ مخصص */}
          {filters.dateRange === 'custom' && (
            <>
              <Grid item xs={12} md={3}>
                <DatePicker
                  label="من تاريخ"
                  value={filters.dateFrom}
                  onChange={(date) => handleFilterChange('dateFrom', date)}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DatePicker
                  label="إلى تاريخ"
                  value={filters.dateTo}
                  onChange={(date) => handleFilterChange('dateTo', date)}
                />
              </Grid>
            </>
          )}

          {/* نوع المستند */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>نوع المستند</InputLabel>
              <Select
                multiple
                value={filters.documentTypes || []}
                onChange={(e) => handleFilterChange('documentTypes', e.target.value)}
                input={<OutlinedInput label="نوع المستند" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} />
                    ))}
                  </Box>
                )}
              >
                {documentTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* الحالة */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>الحالة</InputLabel>
              <Select
                multiple
                value={filters.statuses || []}
                onChange={(e) => handleFilterChange('statuses', e.target.value)}
                input={<OutlinedInput label="الحالة" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} />
                    ))}
                  </Box>
                )}
              >
                {statuses.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* القيمة */}
          <Grid item xs={12} md={6}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="القيمة من"
                  value={filters.amountMin || ''}
                  onChange={(e) => handleFilterChange('amountMin', Number(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="القيمة إلى"
                  value={filters.amountMax || ''}
                  onChange={(e) => handleFilterChange('amountMax', Number(e.target.value))}
                />
              </Grid>
            </Grid>
          </Grid>

          {/* الترتيب */}
          <Grid item xs={12} md={6}>
            <Grid container spacing={2}>
              <Grid item xs={8}>
                <FormControl fullWidth>
                  <InputLabel>ترتيب حسب</InputLabel>
                  <Select
                    value={filters.sortBy || 'dateTimeIssued'}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    <MenuItem value="dateTimeIssued">التاريخ</MenuItem>
                    <MenuItem value="totalAmount">القيمة</MenuItem>
                    <MenuItem value="status">الحالة</MenuItem>
                    <MenuItem value="documentType">نوع المستند</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth>
                  <InputLabel>الترتيب</InputLabel>
                  <Select
                    value={filters.sortOrder || 'desc'}
                    onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  >
                    <MenuItem value="asc">تصاعدي</MenuItem>
                    <MenuItem value="desc">تنازلي</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        {/* أزرار التحكم */}
        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button
            color="error"
            onClick={handleClear}
            startIcon={<ClearIcon />}
          >
            مسح الفلاتر
          </Button>
          <Button
            color="primary"
            onClick={onExport}
            startIcon={<DownloadIcon />}
          >
            تصدير النتائج
          </Button>
        </Box>
      </Collapse>
    </Paper>
  );
};