'use client';
import React from 'react';
import { Box, Button, Grid, Stack, Typography, useTheme } from '@mui/material';
import {
  FiActivity,
  FiAward,
  FiBox,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiGrid,
  FiLayers,
  FiMapPin,
  FiPercent,
  FiRepeat,
  FiRotateCcw,
  FiShield,
  FiShoppingBag,
  FiShoppingCart,
  FiStar,
  FiTrendingUp,
  FiUserCheck,
  FiUserPlus,
  FiUsers,
  FiXCircle,
} from 'react-icons/fi';
import { MdCurrencyRupee } from 'react-icons/md';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import KpiCard from '../kpi-card';
import { buildChartOptions, fmtCompactInr, fmtInr, titleCase } from '../utils';

export default function OverviewTab({ data, isLoading, isError, onRetry, onNavigateTab }) {
  const theme = useTheme();
  const k = data?.kpis || {};
  const trend = data?.revenueTrend || [];
  const orderStatuses = data?.orderStatuses || [];
  const bookingStatuses = data?.bookingStatuses || [];
  const funnel = data?.bookingFunnel || [];

  const revOptions = buildChartOptions(theme, {
    chart: { type: 'area' },
    colors: ['#FB8B05', '#1C6BD2', '#10B981'],
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.32, opacityTo: 0.04, stops: [0, 95] },
    },
    xaxis: { categories: trend.map((t) => t.label) },
    yaxis: { labels: { formatter: (v) => fmtCompactInr(v) } },
    tooltip: { shared: true, y: { formatter: (v) => fmtInr(v) } },
  });

  const orderDonutOpts = buildChartOptions(theme, {
    chart: { type: 'donut' },
    labels: orderStatuses.map((s) => titleCase(s.status)),
    colors: ['#F59E0B', '#3B82F6', '#8B5CF6', '#10B981', '#F43F5E', '#EF4444'],
    legend: { position: 'bottom', horizontalAlign: 'center' },
    plotOptions: {
      pie: {
        donut: {
          size: '72%',
          labels: {
            show: true,
            total: { show: true, label: 'Orders', fontWeight: 700 },
          },
        },
      },
    },
    tooltip: { y: { formatter: (v) => `${v} orders` } },
  });

  const bookingDonutOpts = buildChartOptions(theme, {
    chart: { type: 'donut' },
    labels: bookingStatuses.map((s) => titleCase(s.status)),
    colors: ['#F59E0B', '#FB8B05', '#3B82F6', '#0EA5E9', '#8B5CF6', '#10B981', '#EF4444'],
    legend: { position: 'bottom', horizontalAlign: 'center' },
    plotOptions: {
      pie: {
        donut: {
          size: '72%',
          labels: {
            show: true,
            total: { show: true, label: 'Bookings', fontWeight: 700 },
          },
        },
      },
    },
    tooltip: { y: { formatter: (v) => `${v} bookings` } },
  });

  const funnelOpts = buildChartOptions(theme, {
    chart: { type: 'bar' },
    colors: ['#FB8B05'],
    plotOptions: { bar: { horizontal: true, borderRadius: 6, barHeight: '60%', isFunnel: true } },
    xaxis: { categories: funnel.map((f) => f.stage) },
    dataLabels: { enabled: true, style: { colors: ['#fff'], fontSize: '12px' } },
    legend: { show: false },
  });

  const renderGroup = (heading, items) => (
    <Box key={heading}>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ fontWeight: 700, letterSpacing: '0.08em', display: 'block', mb: 1.25 }}
      >
        {heading}
      </Typography>
      <Grid container spacing={2}>
        {items.map((item) => (
          <Grid key={item.title} size={{ xs: 12, sm: 6, md: 4, lg: item.lg || 2.4 }}>
            <KpiCard isLoading={isLoading} compact {...item} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  return (
    <Stack spacing={3}>
      {/* Revenue KPIs */}
      {renderGroup('Revenue Pulse', [
        { title: "Today's Revenue", ...k.todayRevenue, format: 'currency', color: '#FB8B05', icon: <MdCurrencyRupee size={17} /> },
        { title: 'Yesterday Revenue', ...k.yesterdayRevenue, format: 'currency', color: '#F59E0B', icon: <FiClock size={17} /> },
        { title: 'Weekly Revenue', ...k.weeklyRevenue, format: 'currency', color: '#1C6BD2', icon: <FiTrendingUp size={17} /> },
        { title: 'Monthly Revenue', ...k.monthlyRevenue, format: 'currency', color: '#10B981', icon: <FiActivity size={17} /> },
        { title: 'Yearly Revenue', ...k.yearlyRevenue, format: 'currency', color: '#8B5CF6', icon: <FiAward size={17} /> },
      ])}

      {/* Bookings & Orders KPIs */}
      {renderGroup('Bookings & Orders', [
        { title: "Today's Bookings", ...k.todayBookings, color: '#FB8B05', icon: <FiCalendar size={17} />, onClick: () => onNavigateTab('bookings') },
        { title: 'Pending Bookings', ...k.pendingBookings, color: '#F59E0B', icon: <FiClock size={17} />, onClick: () => onNavigateTab('tables') },
        { title: 'Confirmed Bookings', ...k.confirmedBookings, color: '#0EA5E9', icon: <FiCheckCircle size={17} />, onClick: () => onNavigateTab('bookings') },
        { title: 'Completed Bookings', ...k.completedBookings, color: '#10B981', icon: <FiCheckCircle size={17} />, onClick: () => onNavigateTab('bookings') },
        { title: 'Cancelled Bookings', ...k.cancelledBookings, color: '#F43F5E', icon: <FiXCircle size={17} />, onClick: () => onNavigateTab('bookings') },
        { title: "Today's Orders", ...k.todayOrders, color: '#1C6BD2', icon: <FiShoppingCart size={17} />, onClick: () => onNavigateTab('orders') },
        { title: 'Pending Orders', ...k.pendingOrders, color: '#F59E0B', icon: <FiClock size={17} />, onClick: () => onNavigateTab('tables') },
        { title: 'Completed Orders', ...k.completedOrders, color: '#10B981', icon: <FiCheckCircle size={17} />, onClick: () => onNavigateTab('orders') },
        { title: 'Cancelled / Returned', ...k.cancelledOrders, color: '#F43F5E', icon: <FiRotateCcw size={17} />, onClick: () => onNavigateTab('orders') },
        { title: 'Period Revenue', ...k.periodRevenue, format: 'currency', color: '#8B5CF6', icon: <FiTrendingUp size={17} />, onClick: () => onNavigateTab('revenue') },
      ])}

      {/* People & Catalog KPIs */}
      {renderGroup('Community & Catalog', [
        { title: 'Active Users', ...k.activeUsers, color: '#1C6BD2', icon: <FiUsers size={17} />, onClick: () => onNavigateTab('users') },
        { title: 'New Users', ...k.newUsers, color: '#0EA5E9', icon: <FiUserPlus size={17} />, onClick: () => onNavigateTab('users') },
        { title: 'Active Pandits', ...k.activePandits, color: '#FB8B05', icon: <FiUserCheck size={17} />, onClick: () => onNavigateTab('pandits') },
        { title: 'Verified Pandits', ...k.verifiedPandits, color: '#10B981', icon: <FiShield size={17} />, onClick: () => onNavigateTab('pandits') },
        { title: 'Active Vendors', ...k.activeVendors, color: '#8B5CF6', icon: <FiShoppingBag size={17} />, onClick: () => onNavigateTab('pandits') },
        { title: 'Products', ...k.products, color: '#EC4899', icon: <FiBox size={17} />, lg: 4, onClick: () => onNavigateTab('products') },
        { title: 'Categories', ...k.categories, color: '#14B8A6', icon: <FiGrid size={17} />, lg: 4, onClick: () => onNavigateTab('products') },
        { title: 'Brands', ...k.brands, color: '#64748B', icon: <FiLayers size={17} />, lg: 4, onClick: () => onNavigateTab('products') },
      ])}

      {/* Financial Health & Conversion KPIs */}
      {renderGroup('Unit Economics, Payments & Conversion', [
        { title: 'Avg Order Value', ...k.averageOrderValue, format: 'currency', color: '#1C6BD2', icon: <FiShoppingCart size={17} /> },
        { title: 'Avg Booking Value', ...k.averageBookingValue, format: 'currency', color: '#FB8B05', icon: <FiCalendar size={17} /> },
        { title: 'Avg Rating', ...k.averageRating, format: 'rating', color: '#F59E0B', icon: <FiStar size={17} />, note: `${k.averageRating?.count || 0} reviews` },
        { title: 'Commission Earned', ...k.commissionEarned, format: 'currency', color: '#10B981', icon: <FiPercent size={17} /> },
        { title: 'Platform Revenue', ...k.platformRevenue, format: 'currency', color: '#8B5CF6', icon: <FiTrendingUp size={17} /> },
        { title: 'Refund / Returned', ...k.refundAmount, format: 'currency', color: '#F43F5E', icon: <FiRotateCcw size={17} /> },
        { title: 'Successful Payments', ...k.successfulPayments, color: '#10B981', icon: <FiCreditCard size={17} />, onClick: () => onNavigateTab('payments') },
        { title: 'Failed / Cancelled', ...k.failedPayments, color: '#F43F5E', icon: <FiXCircle size={17} />, onClick: () => onNavigateTab('payments') },
        { title: 'Repeat Customers', ...k.repeatCustomersPct, format: 'percent', color: '#0EA5E9', icon: <FiRepeat size={17} /> },
        { title: 'Conversion Rate', ...k.conversionRate, format: 'percent', color: '#10B981', icon: <FiTrendingUp size={17} /> },
        { title: 'Abandoned Checkout', ...k.abandonedCheckoutPct, format: 'percent', color: '#F59E0B', icon: <FiShoppingCart size={17} /> },
        { title: 'Wallet Balance', ...k.walletBalance, color: '#64748B', icon: <FiCreditCard size={17} />, lg: 4 },
        { title: 'Pending Withdrawals', ...k.pendingWithdrawals, color: '#64748B', icon: <FiClock size={17} />, lg: 4 },
        { title: 'Completed Withdrawals', ...k.completedWithdrawals, color: '#64748B', icon: <FiCheckCircle size={17} />, lg: 4 },
      ])}

      {/* Core Charts Row */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <ChartCard
            title="Combined Revenue Trend"
            subtitle={`Orders + Puja Bookings · ${data?.range?.label || 'Selected Period'}`}
            isLoading={isLoading}
            isError={isError}
            onRetry={onRetry}
            isEmpty={!trend.length}
            height={340}
            action={
              <Button size="small" onClick={() => onNavigateTab('revenue')} sx={{ textTransform: 'none' }}>
                Full Revenue Report →
              </Button>
            }
          >
            <ApexChart
              type="area"
              height={320}
              options={revOptions}
              series={[
                { name: 'Bookings Revenue', data: trend.map((t) => t.bookings) },
                { name: 'Orders Revenue', data: trend.map((t) => t.orders) },
                { name: 'Total Revenue', data: trend.map((t) => t.total) },
              ]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard
            title="Booking Funnel"
            subtitle="Progression from creation to completion"
            isLoading={isLoading}
            isEmpty={!funnel.some((f) => f.count > 0)}
            height={340}
          >
            <ApexChart type="bar" height={320} options={funnelOpts} series={[{ name: 'Bookings', data: funnel.map((f) => f.count) }]} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard
            title="Orders by Status"
            subtitle="Live breakdown (fixed status keys)"
            isLoading={isLoading}
            isEmpty={!orderStatuses.some((s) => s.count > 0)}
            height={310}
          >
            <ApexChart type="donut" height={295} options={orderDonutOpts} series={orderStatuses.map((s) => s.count)} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard
            title="Bookings by Status"
            subtitle="Puja & combo requests"
            isLoading={isLoading}
            isEmpty={!bookingStatuses.some((s) => s.count > 0)}
            height={310}
          >
            <ApexChart type="donut" height={295} options={bookingDonutOpts} series={bookingStatuses.map((s) => s.count)} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard
            title="Explore More Analytics"
            subtitle="Deep-dive reports powered by live MongoDB data"
            height={310}
          >
            <Stack spacing={1.25} sx={{ mt: 0.5 }}>
              {[
                { tab: 'geo', icon: <FiMapPin size={16} />, label: 'Interactive India Geo Map', desc: 'Revenue, bookings & users by state' },
                { tab: 'bookings', icon: <FiCalendar size={16} />, label: 'Booking Heatmap & Peak Hours', desc: '7×24 demand, languages & pandits' },
                { tab: 'products', icon: <FiBox size={16} />, label: 'Inventory & Product Value', desc: 'Low stock, out of stock & top sellers' },
                { tab: 'realtime', icon: <FiActivity size={16} />, label: 'Live Operations Feed', desc: 'Latest orders, bookings, reviews & carts' },
                { tab: 'tables', icon: <FiGrid size={16} />, label: 'Enterprise Export Tables', desc: 'Search, sort, bulk export CSV/Excel' },
              ].map((link) => (
                <Button
                  key={link.tab}
                  variant="outlined"
                  fullWidth
                  onClick={() => onNavigateTab(link.tab)}
                  sx={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    py: 1.1,
                    px: 1.5,
                    borderRadius: 2,
                    textTransform: 'none',
                    borderColor: 'divider',
                  }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Box sx={{ color: '#FB8B05', display: 'flex' }}>{link.icon}</Box>
                    <Box>
                      <Typography variant="body2" fontWeight={700} color="text.primary">
                        {link.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {link.desc}
                      </Typography>
                    </Box>
                  </Stack>
                </Button>
              ))}
            </Stack>
          </ChartCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
