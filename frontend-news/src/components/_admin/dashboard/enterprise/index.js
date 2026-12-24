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
  { key: 'overview', label: 'Overview', icon: <FiGrid size={15} />, color: '#FB8B05' },
  { key: 'bookings', label: 'Bookings', icon: <FiCalendar size={15} />, color: '#2563EB' },
  { key: 'orders', label: 'Orders', icon: <FiShoppingBag size={15} />, color: '#059669' },
  { key: 'revenue', label: 'Revenue', icon: <MdCurrencyRupee size={15} />, color: '#7C3AED' },
  { key: 'users', label: 'Users', icon: <FiUsers size={15} />, color: '#0284C7' },
  { key: 'pandits', label: 'Pandits', icon: <FiUserCheck size={15} />, color: '#D97706' },
  { key: 'products', label: 'Products', icon: <FiBox size={15} />, color: '#DB2777' },
  { key: 'payments', label: 'Payments', icon: <FiCreditCard size={15} />, color: '#4F46E5' },
  { key: 'geo', label: 'India Map', icon: <FiMap size={15} />, color: '#0D9488' },
  { key: 'realtime', label: 'Real-Time', icon: <FiActivity size={15} />, color: '#E11D48' },
  { key: 'tables', label: 'Data Tables', icon: <FiGrid size={15} />, color: '#3B82F6' },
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

      {/* Vibrant Enterprise Hero Header */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          mb: 2.25,
          p: { xs: 2.25, sm: 2.75 },
          borderRadius: 3.5,
          color: '#fff',
          background: (t) =>
            t.palette.mode === 'dark'
              ? 'linear-gradient(125deg, #9A3412 0%, #C2410C 32%, #6D28D9 78%, #1E3A8A 100%)'
              : 'linear-gradient(125deg, #FF7A00 0%, #FB8B05 34%, #EC4899 72%, #7C3AED 100%)',
          boxShadow: (t) =>
            t.palette.mode === 'dark'
              ? '0 14px 36px rgba(109,40,217,0.32)'
              : '0 14px 34px rgba(251,139,5,0.28)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -60,
            right: -40,
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.24) 0%, transparent 70%)',
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: -70,
            left: '28%',
            width: 220,
            height: 220,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(254,240,138,0.22) 0%, transparent 70%)',
            pointerEvents: 'none',
          },
          '@keyframes livePulse': {
            '0%, 100%': { opacity: 1, transform: 'scale(1)' },
            '50%': { opacity: 0.45, transform: 'scale(1.35)' },
          },
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
          sx={{ position: 'relative', zIndex: 1 }}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{ letterSpacing: '-0.02em', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.12)' }}
              >
                Analytics Command Center
              </Typography>
              <Chip
                size="small"
                clickable
                onClick={() => setAutoRefresh((v) => !v)}
                label={
                  <Stack direction="row" spacing={0.6} alignItems="center">
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: autoRefresh ? '#34D399' : '#CBD5E1',
                        ...(autoRefresh ? { animation: 'livePulse 1.6s ease-in-out infinite' } : {}),
                      }}
                    />
                    <span>{autoRefresh ? 'LIVE' : 'PAUSED'}</span>
                  </Stack>
                }
                sx={{
                  height: 24,
                  fontWeight: 700,
                  fontSize: 10.5,
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' },
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', mt: 0.35 }}>
              Real-time Adhyatmah intelligence across Puja Bookings, E-Commerce Orders, Pandits, Users & Payments
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" className="no-print">
            <Tooltip title="Refresh live data">
              <IconButton
                onClick={handleRefresh}
                sx={{
                  color: '#fff',
                  bgcolor: 'rgba(255,255,255,0.16)',
                  border: '1px solid rgba(255,255,255,0.32)',
                  borderRadius: 2,
                  backdropFilter: 'blur(8px)',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.26)' },
                }}
              >
                <FiRefreshCw size={16} />
              </IconButton>
            </Tooltip>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FiPrinter size={14} />}
              onClick={printDashboard}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.45)',
                bgcolor: 'rgba(255,255,255,0.12)',
                backdropFilter: 'blur(8px)',
                '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.24)' },
              }}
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
                bgcolor: '#FFFFFF',
                color: '#EA580C',
                boxShadow: '0 6px 16px rgba(0,0,0,0.18)',
                '&:hover': { bgcolor: '#FFF7ED' },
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
      </Box>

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
            <Tab
              key={t.key}
              value={t.key}
              label={t.label}
              icon={t.icon}
              iconPosition="start"
              sx={{
                '& .MuiTab-iconWrapper, & > svg, & > *:first-of-type': {
                  color: t.color,
                },
                '&:hover': {
                  color: `${t.color} !important`,
                  bgcolor: (th) => `${alpha(t.color, th.palette.mode === 'dark' ? 0.16 : 0.09)} !important`,
                  '&::after': {
                    backgroundColor: `${alpha(t.color, 0.42)} !important`,
                  },
                },
                '&.Mui-selected': {
                  color: `${t.color} !important`,
                  bgcolor: (th) => `${alpha(t.color, th.palette.mode === 'dark' ? 0.16 : 0.1)} !important`,
                  '&::after': {
                    backgroundColor: `${t.color} !important`,
                  },
                },
              }}
            />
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
