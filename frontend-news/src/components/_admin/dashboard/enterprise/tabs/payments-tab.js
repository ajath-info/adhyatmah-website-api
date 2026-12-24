'use client';
import React from 'react';
import { Grid, Stack, useTheme } from '@mui/material';
import { FiCheckCircle, FiClock, FiCreditCard, FiRotateCcw, FiXCircle } from 'react-icons/fi';
import { MdCurrencyRupee } from 'react-icons/md';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import KpiCard from '../kpi-card';
import { buildChartOptions, fmtCompactInr, fmtInr } from '../utils';

export default function PaymentsTab({ data, isLoading, isError, onRetry }) {
  const theme = useTheme();
  const s = data?.summary || {};
  const gateways = data?.gatewayWise || [];
  const trend = data?.trend || [];

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Successful" value={s.successful?.count || 0} color="#10B981" icon={<FiCheckCircle size={17} />} note={fmtInr(s.successful?.amount || 0)} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Pending" value={s.pending?.count || 0} color="#F59E0B" icon={<FiClock size={17} />} note={fmtInr(s.pending?.amount || 0)} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Failed" value={s.failed?.count || 0} color="#F43F5E" icon={<FiXCircle size={17} />} note={fmtInr(s.failed?.amount || 0)} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Refunded / Cancel" value={s.refunded?.count || 0} color="#EF4444" icon={<FiRotateCcw size={17} />} note={fmtInr(s.refunded?.amount || 0)} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Success Rate" value={s.successRate || 0} format="percent" color="#1C6BD2" icon={<FiCreditCard size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}><KpiCard compact isLoading={isLoading} title="Avg Tx Value" value={s.avgTransactionValue || 0} format="currency" color="#FB8B05" icon={<MdCurrencyRupee size={17} />} /></Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <ChartCard title="Transaction Value Trend" subtitle={`Derived across Orders + Bookings · ${s.vendorPayoutRecords || 0} vendor payout records`} isLoading={isLoading} isError={isError} onRetry={onRetry} isEmpty={!trend.length} height={310}>
            <ApexChart
              type="area"
              height={295}
              options={buildChartOptions(theme, {
                chart: { type: 'area' },
                colors: ['#10B981'],
                xaxis: { categories: trend.map((t) => t.label) },
                yaxis: { labels: { formatter: (v) => fmtCompactInr(v) } },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
              })}
              series={[{ name: 'Amount', data: trend.map((t) => t.value) }]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard title="Payment Success Gauge" isLoading={isLoading} height={310}>
            <ApexChart
              type="radialBar"
              height={290}
              options={buildChartOptions(theme, {
                chart: { type: 'radialBar' },
                colors: ['#10B981'],
                labels: ['Success Rate'],
                plotOptions: { radialBar: { hollow: { size: '64%' }, dataLabels: { value: { fontSize: '28px', fontWeight: 800, formatter: (v) => `${Number(v).toFixed(1)}%` } } } },
              })}
              series={[Number(s.successRate || 0)]}
            />
          </ChartCard>
        </Grid>

        <Grid size={12}>
          <ChartCard title="Gateway-Wise Breakdown" isLoading={isLoading} isEmpty={!gateways.length} height={290}>
            <ApexChart
              type="bar"
              height={275}
              options={buildChartOptions(theme, {
                chart: { type: 'bar' },
                colors: ['#FB8B05', '#1C6BD2'],
                plotOptions: { bar: { horizontal: true, borderRadius: 6 } },
                xaxis: { categories: gateways.map((g) => g.label), labels: { formatter: (v) => fmtCompactInr(v) } },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
              })}
              series={[{ name: 'Volume', data: gateways.map((g) => g.value) }]}
            />
          </ChartCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
