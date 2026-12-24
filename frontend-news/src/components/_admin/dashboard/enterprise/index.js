'use client';
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  GlobalStyles,
  IconButton,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FiActivity,
  FiBox,
  FiCalendar,
  FiCreditCard,
  FiDownload,
  FiGrid,
  FiMap,
  FiPrinter,
  FiRefreshCw,
  FiShoppingBag,
  FiUserCheck,
  FiUsers,
} from 'react-icons/fi';
import { MdCurrencyRupee } from 'react-icons/md';
import * as api from 'src/services';
import GlobalFilterBar, { DEFAULT_FILTERS } from './global-filter-bar';
import { exportRowsToCsv, exportWorkbook, printDashboard } from './export-utils';
import OverviewTab from './tabs/overview-tab';

const BookingsTab = lazy(() => import('./tabs/bookings-tab'));
const OrdersTab = lazy(() => import('./tabs/orders-tab'));
const RevenueTab = lazy(() => import('./tabs/revenue-tab'));
const UsersTab = lazy(() => import('./tabs/users-tab'));
const PanditsTab = lazy(() => import('./tabs/pandits-tab'));
const ProductsTab = lazy(() => import('./tabs/products-tab'));
const PaymentsTab = lazy(() => import('./tabs/payments-tab'));
const RealtimeTab = lazy(() => import('./tabs/realtime-tab'));
const IndiaGeoMap = lazy(() => import('./india-map'));
const EnterpriseDataTables = lazy(() => import('./data-table'));

const TABS = [
  { key: 'overview', label: 'Overview', icon: <FiGrid size={15} /> },
  { key: 'bookings', label: 'Bookings', icon: <FiCalendar size={15} /> },
  { key: 'orders', label: 'Orders', icon: <FiShoppingBag size={15} /> },
  { key: 'revenue', label: 'Revenue', icon: <MdCurrencyRupee size={15} /> },
  { key: 'users', label: 'Users', icon: <FiUsers size={15} /> },
  { key: 'pandits', label: 'Pandits', icon: <FiUserCheck size={15} /> },
  { key: 'products', label: 'Products', icon: <FiBox size={15} /> },
  { key: 'payments', label: 'Payments', icon: <FiCreditCard size={15} /> },
  { key: 'geo', label: 'India Map', icon: <FiMap size={15} /> },
  { key: 'realtime', label: 'Real-Time', icon: <FiActivity size={15} /> },
  { key: 'tables', label: 'Data Tables', icon: <FiGrid size={15} /> },
];

const TabSkeleton = () => (
  <Stack spacing={2}>
    <Skeleton variant="rounded" height={110} sx={{ borderRadius: 3 }} />
    <Skeleton variant="rounded" height={340} sx={{ borderRadius: 3 }} />
  </Stack>
);

export default function EnterpriseAdminDashboard() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('overview');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [exportAnchor, setExportAnchor] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Debounce search so rapid typing doesn't spam API
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(id);
  }, [filters.search]);

  const effectiveFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  );

  // Load dynamic filter dropdown options once
  const { data: metaRes } = useQuery({
    queryKey: ['admin-analytics-meta'],
    queryFn: () => api.adminAnalyticsMeta(false),
    staleTime: 60 * 1000,
  });
  const meta = metaRes?.data || {};

  // Active tab data (lazy-fetched ONLY when tab is open!)
  const refetchMs = autoRefresh ? (tab === 'realtime' ? 30000 : 60000) : false;

  const overviewQ = useQuery({
    queryKey: ['admin-analytics', 'overview', effectiveFilters],
    queryFn: () => api.adminAnalyticsSection('overview', effectiveFilters),
    enabled: tab === 'overview',
    refetchInterval: refetchMs,
  });

  const activeSectionQ = useQuery({
    queryKey: ['admin-analytics', tab, effectiveFilters],
    queryFn: () => api.adminAnalyticsSection(tab, effectiveFilters),
    enabled: !['overview', 'tables'].includes(tab),
    refetchInterval: refetchMs,
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    queryClient.invalidateQueries({ queryKey: ['admin-analytics-meta'] });
    queryClient.invalidateQueries({ queryKey: ['admin-analytics-table'] });
  };

  const handleExportWorkbook = async () => {
    setExportAnchor(null);
    setExporting(true);
    try {
      const [ov, rev, bk, ord, geo] = await Promise.all([
        api.adminAnalyticsSection('overview', effectiveFilters),
        api.adminAnalyticsSection('revenue', effectiveFilters),
        api.adminAnalyticsSection('bookings', effectiveFilters),
        api.adminAnalyticsSection('orders', effectiveFilters),
        api.adminAnalyticsSection('geo', effectiveFilters),
      ]);
      const kpiRows = Object.entries(ov?.data?.kpis || {}).map(([k, v]) => ({
        Metric: k,
        Value: v?.unsupported ? 'Not tracked' : v?.value ?? 0,
        Previous: v?.prev ?? '',
        GrowthPct: v?.growth ?? '',
        Note: v?.note || '',
      }));
      exportWorkbook(`adhyatmah-analytics-${filters.preset}`, [
        { name: 'KPI Summary', rows: kpiRows },
        { name: 'Revenue Trend', rows: ov?.data?.revenueTrend || [] },
        { name: 'Bookings by City', rows: bk?.data?.byCity || [] },
        { name: 'Bookings by Category', rows: bk?.data?.byCategory || [] },
        { name: 'Top Products', rows: ord?.data?.topSellingProducts || [] },
        { name: 'Revenue by State', rows: rev?.data?.byState || [] },
        { name: 'India Geo Matrix', rows: geo?.data?.states || [] },
      ]);
    } finally {
      setExporting(false);
    }
  };

  const handleExportCsv = async () => {
    setExportAnchor(null);
    const ov = overviewQ.data || (await api.adminAnalyticsSection('overview', effectiveFilters));
    const rows = Object.entries(ov?.data?.kpis || {}).map(([metric, obj]) => ({
      metric,
      value: obj?.unsupported ? 'N/A' : obj?.value ?? 0,
      prev: obj?.prev ?? '',
      growth: obj?.growth ?? '',
    }));
    exportRowsToCsv(
      `adhyatmah-kpis-${filters.preset}`,
      [
        { key: 'metric', label: 'Metric' },
        { key: 'value', label: 'Value' },
        { key: 'prev', label: 'Previous Period' },
        { key: 'growth', label: 'Growth %' },
      ],
      rows
    );
  };

  const currentData = activeSectionQ.data?.data;

  return (
    <Box
      sx={{
        pb: 5,
        '@keyframes dashFadeIn': {
          from: { opacity: 0, transform: 'translateY(6px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <GlobalStyles
        styles={{
          '@media print': {
            '.no-print, header, nav, aside, .MuiDrawer-root': { display: 'none !important' },
            main: { padding: '0 !important', margin: '0 !important' },
            body: { background: '#fff !important' },
          },
        }}
      />

      {/* Enterprise Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
              Analytics Command Center
            </Typography>
            <Chip
              size="small"
              label={autoRefresh ? 'LIVE' : 'PAUSED'}
              clickable
              onClick={() => setAutoRefresh((v) => !v)}
              sx={{
                height: 22,
                fontWeight: 700,
                fontSize: 10.5,
                bgcolor: autoRefresh ? alpha('#10B981', 0.14) : alpha('#64748B', 0.14),
                color: autoRefresh ? '#059669' : 'text.secondary',
              }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Real-time Adhyatmah intelligence across Puja Bookings, E-Commerce Orders, Pandits, Users & Payments
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" className="no-print">
          <Tooltip title="Refresh live data">
            <IconButton
              onClick={handleRefresh}
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
            >
              <FiRefreshCw size={16} />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            size="small"
            startIcon={<FiPrinter size={14} />}
            onClick={printDashboard}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            PDF / Print
          </Button>
          <Button
            variant="contained"
            size="small"
            disabled={exporting}
            startIcon={<FiDownload size={14} />}
            onClick={(e) => setExportAnchor(e.currentTarget)}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 700,
              bgcolor: '#FB8B05',
              '&:hover': { bgcolor: '#e07b00' },
            }}
          >
            {exporting ? 'Exporting...' : 'Export'}
          </Button>
          <Menu anchorEl={exportAnchor} open={Boolean(exportAnchor)} onClose={() => setExportAnchor(null)}>
            <MenuItem onClick={handleExportWorkbook}>Full Dashboard Excel (.xlsx)</MenuItem>
            <MenuItem onClick={handleExportCsv}>KPI Summary CSV (.csv)</MenuItem>
            <MenuItem onClick={() => { setExportAnchor(null); printDashboard(); }}>Print / Save as PDF</MenuItem>
          </Menu>
        </Stack>
      </Stack>

      {/* Sticky Global Filter Bar */}
      <GlobalFilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
        meta={meta}
      />

      {/* Enterprise Section Tabs */}
      <Box
        className="no-print"
        sx={{
          mb: 2.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Tabs
          value={tab}
          onChange={(_e, next) => setTab(next)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            minHeight: 46,
            '& .MuiTabs-scroller': {
              minHeight: 46,
            },
            '& .MuiTabs-flexContainer': {
              gap: 0.5,
              alignItems: 'center',
            },
            '& .MuiTabs-indicator': {
              display: 'none',
            },
            '& .MuiTabScrollButton-root': {
              width: 32,
              height: 32,
              alignSelf: 'center',
              borderRadius: 1.5,
              color: 'text.secondary',
              '&:hover': {
                bgcolor: alpha('#FB8B05', 0.1),
                color: '#FB8B05',
              },
              '&.Mui-disabled': {
                opacity: 0.25,
              },
            },
            '& .MuiTab-root': {
              position: 'relative',
              boxSizing: 'border-box',
              minHeight: 46,
              height: 46,
              minWidth: 'auto',
              px: 1.75,
              py: 0,
              marginRight: '0 !important',
              display: 'inline-flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.75,
              whiteSpace: 'nowrap',
              textTransform: 'none',
              fontWeight: 600,
              fontSize: 13.5,
              lineHeight: 1,
              color: 'text.secondary',
              borderRadius: '8px 8px 0 0',
              transition: 'color 150ms ease, background-color 150ms ease',
              '&::after': {
                content: '""',
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 3,
                borderRadius: '3px 3px 0 0',
                backgroundColor: 'transparent',
                transition: 'background-color 150ms ease',
                pointerEvents: 'none',
              },
              '& .MuiTab-iconWrapper, & > svg, & > *:first-of-type': {
                marginRight: '0 !important',
                marginBottom: '0 !important',
                display: 'inline-flex',
                alignItems: 'center',
              },
              '&:hover': {
                color: '#FB8B05',
                bgcolor: (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.12 : 0.07),
                '&::after': {
                  backgroundColor: alpha('#FB8B05', 0.35),
                },
              },
              '&.Mui-selected': {
                color: '#FB8B05',
                fontWeight: 600,
                bgcolor: (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.1 : 0.06),
                '&::after': {
                  backgroundColor: '#FB8B05',
                },
              },
            },
          }}
        >
          {TABS.map((t) => (
            <Tab key={t.key} value={t.key} label={t.label} icon={t.icon} iconPosition="start" />
          ))}
        </Tabs>
      </Box>

      {/* Tab Content (lazy-loaded with smooth fade-in) */}
      <Box key={tab} sx={{ animation: 'dashFadeIn 0.25s ease' }}>
        <Suspense fallback={<TabSkeleton />}>
          {tab === 'overview' && (
            <OverviewTab
              data={overviewQ.data?.data}
              isLoading={overviewQ.isPending}
              isError={overviewQ.isError}
              onRetry={() => overviewQ.refetch()}
              onNavigateTab={setTab}
            />
          )}
          {tab === 'bookings' && (
            <BookingsTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'orders' && (
            <OrdersTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'revenue' && (
            <RevenueTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'users' && (
            <UsersTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'pandits' && (
            <PanditsTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'products' && (
            <ProductsTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'payments' && (
            <PaymentsTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'geo' && (
            <IndiaGeoMap
              states={currentData?.states || []}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
              selectedState={filters.state}
              onSelectState={(st) => setFilters((prev) => ({ ...prev, state: st }))}
            />
          )}
          {tab === 'realtime' && (
            <RealtimeTab
              data={currentData}
              isLoading={activeSectionQ.isPending}
              isError={activeSectionQ.isError}
              onRetry={() => activeSectionQ.refetch()}
            />
          )}
          {tab === 'tables' && <EnterpriseDataTables filters={effectiveFilters} />}
        </Suspense>
      </Box>
    </Box>
  );
}
