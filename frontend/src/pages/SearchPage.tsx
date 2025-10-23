import React, { useState, useEffect } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { AdvancedSearch } from '../components/AdvancedSearch';
import { SearchResults } from '../components/SearchResults';
import { SearchFilters, SearchResult, SearchService } from '../services/searchService';
import { useSnackbar } from 'notistack';
import { useTranslation } from 'react-i18next';

/**
 * صفحة البحث الرئيسية
 */
export const SearchPage: React.FC = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [filters, setFilters] = useState<SearchFilters>({
    keyword: '',
    dateRange: 'month',
    page: 0,
    pageSize: 20
  });

  // القوائم المرجعية
  const [documentTypes, setDocumentTypes] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [taxTypes, setTaxTypes] = useState<string[]>([]);
  const [activityCodes, setActivityCodes] = useState<string[]>([]);

  // تحميل القوائم المرجعية
  useEffect(() => {
    const loadReferenceData = async () => {
      try {
        const [types, stats, taxes, activities] = await Promise.all([
          SearchService.getDocumentTypes(),
          SearchService.getStatuses(),
          SearchService.getTaxTypes(),
          SearchService.getActivityCodes()
        ]);
        
        setDocumentTypes(types);
        setStatuses(stats);
        setTaxTypes(taxes);
        setActivityCodes(activities);
      } catch (error) {
        console.error('Error loading reference data:', error);
        enqueueSnackbar(t('errors.loadingReferenceData'), { variant: 'error' });
      }
    };

    loadReferenceData();
  }, [t, enqueueSnackbar]);

  // تنفيذ البحث
  const handleSearch = async (newFilters: SearchFilters) => {
    setIsLoading(true);
    try {
      const { results: searchResults, total } = await SearchService.search(newFilters);
      setResults(searchResults);
      setTotalCount(total);
      setFilters(newFilters);
    } catch (error) {
      console.error('Search error:', error);
      enqueueSnackbar(t('errors.searchFailed'), { variant: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  // تصدير النتائج
  const handleExport = async () => {
    try {
      await SearchService.exportResults(filters);
      enqueueSnackbar(t('success.exportStarted'), { variant: 'success' });
    } catch (error) {
      console.error('Export error:', error);
      enqueueSnackbar(t('errors.exportFailed'), { variant: 'error' });
    }
  };

  // تغيير الصفحة
  const handlePageChange = (newPage: number) => {
    handleSearch({
      ...filters,
      page: newPage
    });
  };

  // تغيير عدد العناصر في الصفحة
  const handlePageSizeChange = (newPageSize: number) => {
    handleSearch({
      ...filters,
      pageSize: newPageSize,
      page: 0
    });
  };

  // عرض المستند
  const handleViewDocument = (id: string) => {
    // تنفيذ عرض المستند
  };

  // تنزيل المستند
  const handleDownloadDocument = async (id: string) => {
    try {
      await SearchService.downloadDocument(id);
      enqueueSnackbar(t('success.downloadStarted'), { variant: 'success' });
    } catch (error) {
      console.error('Download error:', error);
      enqueueSnackbar(t('errors.downloadFailed'), { variant: 'error' });
    }
  };

  // طباعة المستند
  const handlePrintDocument = async (id: string) => {
    try {
      await SearchService.printDocument(id);
    } catch (error) {
      console.error('Print error:', error);
      enqueueSnackbar(t('errors.printFailed'), { variant: 'error' });
    }
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 3 }}>
        <Typography variant="h4" gutterBottom>
          {t('search.title')}
        </Typography>

        <AdvancedSearch
          onSearch={handleSearch}
          onExport={handleExport}
          isLoading={isLoading}
          documentTypes={documentTypes}
          statuses={statuses}
          taxTypes={taxTypes}
          activityCodes={activityCodes}
        />

        <SearchResults
          results={results}
          totalCount={totalCount}
          page={filters.page}
          pageSize={filters.pageSize}
          isLoading={isLoading}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onView={handleViewDocument}
          onDownload={handleDownloadDocument}
          onPrint={handlePrintDocument}
        />
      </Box>
    </Container>
  );
};