'use client';
import React, { useState } from 'react';
import { Chip, Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, alpha, useTheme } from '@mui/material';
import { FiCreditCard, FiPercent, FiRotateCcw, FiTag, FiTrendingUp } from 'react-icons/fi';
import { MdCurrencyRupee } from 'react-icons/md';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import KpiCard from '../kpi-card';
import { buildChartOptions, fmtCompactInr, fmtInr } from '../utils';

const GRANS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'quarterly', label: 'Quarterly' },
  { key: 'yearly', label: 'Yearly' },
];

export default function RevenueTab({ data, isLoading, isError, onRetry }) {
  const theme = useTheme();
  const [gran, setGran] = useState('monthly');
  const s = data?.summary || {};
  const trend = data?.trends?.[gran] || [];

  const barOpts = (labels, color = '#FB8B05') =>
    buildChartOptions(theme, {
      chart: { type: 'bar' },
      colors: [color],
      plotOptions: { bar: { horizontal: true, borderRadius: 5 } },
      xaxis: { categories: labels, labels: { formatter: (v) => fmtCompactInr(v) } },
      tooltip: { y: { formatter: (v) => fmtInr(v) } },
    });

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Gross Revenue" value={s.grossRevenue} format="currency" color="#FB8B05" icon={<MdCurrencyRupee size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Net Revenue" value={s.netRevenue} format="currency" color="#10B981" icon={<FiTrendingUp size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Commission" value={s.commission} format="currency" color="#8B5CF6" icon={<FiPercent size={17} />} note={`${s.commissionRatePct || 0}% rate`} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Platform Profit" value={s.platformProfit} format="currency" color="#1C6BD2" icon={<FiCreditCard size={17} />} note={`Incl. ${fmtInr(s.shipping || 0)} ship`} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Discounts / Tax" value={s.discount} format="currency" color="#F59E0B" icon={<FiTag size={17} />} note={`Tax: ${fmtInr(s.tax || 0)}`} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Refunds / Cancelled" value={s.refundTotal} format="currency" color="#F43F5E" icon={<FiRotateCcw size={17} />} note={`${s.refundCount || 0} tx`} /></Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <ChartCard
            title="Revenue Trend (Orders vs Bookings)"
            isLoading={isLoading}
            isError={isError}
            onRetry={onRetry}
            isEmpty={!trend.length}
            height={330}
            action={
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {GRANS.map((g) => (
                  <Chip
                    key={g.key}
                    size="small"
                    clickable
                    label={g.label}
                    onClick={() => setGran(g.key)}
                    sx={{
                      fontSize: 11,
                      fontWeight: gran === g.key ? 700 : 500,
                      bgcolor: gran === g.key ? '#FB8B05' : alpha(theme.palette.text.primary, 0.06),
                      color: gran === g.key ? '#fff' : 'text.primary',
                    }}
                  />
                ))}
              </Stack>
            }
          >
            <ApexChart
              type="bar"
              height={310}
              options={buildChartOptions(theme, {
                chart: { type: 'bar', stacked: true },
                colors: ['#FB8B05', '#1C6BD2'],
                plotOptions: { bar: { borderRadius: 4, columnWidth: '52%' } },
                xaxis: { categories: trend.map((t) => t.label) },
                yaxis: { labels: { formatter: (v) => fmtCompactInr(v) } },
                tooltip: { shared: true, intersect: false, y: { formatter: (v) => fmtInr(v) } },
              })}
              series={[
                { name: 'Bookings', data: trend.map((t) => t.bookings) },
                { name: 'Orders', data: trend.map((t) => t.orders) },
              ]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard title="Payment Gateway Comparison" isLoading={isLoading} isEmpty={!(data?.paymentGateways || []).length} height={330}>
            <ApexChart
              type="donut"
              height={310}
              options={buildChartOptions(theme, {
                chart: { type: 'donut' },
                labels: (data?.paymentGateways || []).map((x) => x.label),
                legend: { position: 'bottom' },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
              })}
              series={(data?.paymentGateways || []).map((x) => x.value)}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Revenue by Category" isLoading={isLoading} isEmpty={!(data?.byCategory || []).length} height={310}>
            <ApexChart type="bar" height={295} options={barOpts((data?.byCategory || []).map((x) => x.label), '#FB8B05')} series={[{ name: 'Revenue', data: (data?.byCategory || []).map((x) => x.value) }]} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Revenue by City" isLoading={isLoading} isEmpty={!(data?.byCity || []).length} height={310}>
            <ApexChart type="bar" height={295} options={barOpts((data?.byCity || []).map((x) => x.label), '#1C6BD2')} series={[{ name: 'Revenue', data: (data?.byCity || []).map((x) => x.value) }]} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Revenue by State" isLoading={isLoading} isEmpty={!(data?.byState || []).length} height={290}>
            <ApexChart type="bar" height={275} options={barOpts((data?.byState || []).map((x) => x.label), '#10B981')} series={[{ name: 'Revenue', data: (data?.byState || []).map((x) => x.value) }]} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Revenue by Country" isLoading={isLoading} isEmpty={!(data?.byCountry || []).length} height={290}>
            <ApexChart
              type="pie"
              height={275}
              options={buildChartOptions(theme, {
                chart: { type: 'pie' },
                labels: (data?.byCountry || []).map((x) => x.label),
                legend: { position: 'bottom' },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
              })}
              series={(data?.byCountry || []).map((x) => x.value)}
            />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Top Pandits by Revenue" isLoading={isLoading} isEmpty={!(data?.byPandit || []).length} height={290}>
            <ApexChart type="bar" height={275} options={barOpts((data?.byPandit || []).map((x) => x.label), '#8B5CF6')} series={[{ name: 'Revenue', data: (data?.byPandit || []).map((x) => x.value) }]} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Revenue by Vendor & Coupon Usage" isLoading={isLoading} isEmpty={!(data?.byVendor || []).length && !(data?.couponUsage || []).length} height={290}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Source</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Type</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(data?.byVendor || []).map((v) => (
                    <TableRow key={`v-${v.label}`} hover>
                      <TableCell><Typography variant="body2" fontWeight={600}>{v.label}</Typography></TableCell>
                      <TableCell align="right">Vendor</TableCell>
                      <TableCell align="right">{fmtInr(v.value)}</TableCell>
                    </TableRow>
                  ))}
                  {(data?.couponUsage || []).map((c) => (
                    <TableRow key={`c-${c.label}`} hover>
                      <TableCell><Typography variant="body2" fontWeight={600}>{c.label}</Typography></TableCell>
                      <TableCell align="right">Coupon ({c.count}×)</TableCell>
                      <TableCell align="right">{fmtInr(c.value)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </ChartCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
