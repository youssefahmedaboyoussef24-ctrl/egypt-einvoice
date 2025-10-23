import React from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Typography,
  Chip,
  Tooltip,
  CircularProgress,
  NoSsr,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  GetApp as DownloadIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { SearchResult } from '../../services/searchService';

interface SearchResultsProps {
  results: SearchResult[];
  totalCount: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (id: string) => void;
  onDownload: (id: string) => void;
  onPrint: (id: string) => void;
}

/**
 * مكون عرض نتائج البحث
 */
export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  totalCount,
  page,
  pageSize,
  isLoading,
  onPageChange,
  onPageSizeChange,
  onView,
  onDownload,
  onPrint,
}) => {
  // تعيين لون الحالة
  const getStatusColor = (status: string): 'success' | 'error' | 'warning' | 'default' => {
    switch (status.toLowerCase()) {
      case 'submitted':
      case 'valid':
        return 'success';
      case 'rejected':
      case 'invalid':
        return 'error';
      case 'pending':
      case 'processing':
        return 'warning';
      default:
        return 'default';
    }
  };

  // معالجة تغيير الصفحة
  const handleChangePage = (_: unknown, newPage: number) => {
    onPageChange(newPage);
  };

  // معالجة تغيير عدد العناصر في الصفحة
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    onPageSizeChange(parseInt(event.target.value, 10));
    onPageChange(0);
  };

  return (
    <Paper elevation={3}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>رقم المستند</TableCell>
              <TableCell>النوع</TableCell>
              <TableCell>التاريخ</TableCell>
              <TableCell>المورد/العميل</TableCell>
              <TableCell>القيمة</TableCell>
              <TableCell>الحالة</TableCell>
              <TableCell>الإجراءات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : results.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="textSecondary">
                    لا توجد نتائج
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              results.map((result) => (
                <TableRow key={result.id} hover>
                  <TableCell>{result.documentNumber}</TableCell>
                  <TableCell>
                    <Tooltip title={result.documentTypeDescription || ''}>
                      <Typography variant="body2">
                        {result.documentType}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <NoSsr>
                      {formatDate(result.dateTimeIssued)}
                    </NoSsr>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" noWrap>
                      {result.partyName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary" noWrap>
                      {result.partyTaxNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatCurrency(result.totalAmount)}
                    </Typography>
                    {result.taxAmount && (
                      <Typography variant="caption" color="textSecondary">
                        ضريبة: {formatCurrency(result.taxAmount)}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={result.status}
                      size="small"
                      color={getStatusColor(result.status)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="عرض">
                        <IconButton
                          size="small"
                          onClick={() => onView(result.id)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="تنزيل">
                        <IconButton
                          size="small"
                          onClick={() => onDownload(result.id)}
                        >
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="طباعة">
                        <IconButton
                          size="small"
                          onClick={() => onPrint(result.id)}
                        >
                          <PrintIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        rowsPerPage={pageSize}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 20, 50, 100]}
        labelRowsPerPage="عدد العناصر في الصفحة:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} من ${count !== -1 ? count : `أكثر من ${to}`}`
        }
      />
    </Paper>
  );
};