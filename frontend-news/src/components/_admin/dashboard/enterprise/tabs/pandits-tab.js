'use client';
import React from 'react';
import { Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useTheme } from '@mui/material';
import { FiCheckCircle, FiClock, FiPercent, FiShield, FiUserCheck, FiUsers, FiXCircle } from 'react-icons/fi';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import KpiCard from '../kpi-card';
import { buildChartOptions, fmtInr, titleCase } from '../utils';

function PanditTable({ rows = [], mode = 'bookings' }) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 700 }}>Pandit</TableCell>
            <TableCell>City</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700 }}>{mode === 'rating' ? 'Rating' : mode === 'revenue' ? 'Revenue' : 'Bookings'}</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700 }}>Accept %</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((p) => (
            <TableRow key={p.id} hover>
              <TableCell><Typography variant="body2" fontWeight={600}>{p.name}</Typography></TableCell>
              <TableCell>{p.city}</TableCell>
              <TableCell align="right">
                <Typography variant="body2" fontWeight={700}>
                  {mode === 'rating' ? `${p.rating} ★ (${p.reviewCount})` : mode === 'revenue' ? fmtInr(p.revenue) : p.bookings}
                </Typography>
              </TableCell>
              <TableCell align="right">{p.acceptanceRate}%</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default function PanditsTab({ data, isLoading, isError, onRetry }) {
  const theme = useTheme();
  const s = data?.summary || {};

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><KpiCard compact isLoading={isLoading} title="Total Pandits" value={s.totalPandits} color="#FB8B05" icon={<FiUsers size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><KpiCard compact isLoading={isLoading} title="Verified Pandits" value={s.verifiedPandits} color="#10B981" icon={<FiShield size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><KpiCard compact isLoading={isLoading} title="Pending Verification" value={s.pendingVerification} color="#F59E0B" icon={<FiClock size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><KpiCard compact isLoading={isLoading} title="Active / Inactive" value={s.active} color="#1C6BD2" icon={<FiUserCheck size={17} />} note={`${s.inactive || 0} inactive`} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><KpiCard compact isLoading={isLoading} title="Acceptance Rate" value={s.acceptanceRate} format="percent" color="#10B981" icon={<FiCheckCircle size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><KpiCard compact isLoading={isLoading} title="Cancellation Rate" value={s.cancellationRate} format="percent" color="#F43F5E" icon={<FiXCircle size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><KpiCard compact isLoading={isLoading} title="Avg Response Time" value={null} unsupported note="No acceptedAt timestamp in Booking schema" color="#64748B" icon={<FiPercent size={17} />} /></Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Booking Acceptance Gauge" isLoading={isLoading} isError={isError} onRetry={onRetry} height={280}>
            <ApexChart
              type="radialBar"
              height={265}
              options={buildChartOptions(theme, {
                chart: { type: 'radialBar' },
                labels: ['Acceptance Rate'],
                colors: ['#10B981'],
                plotOptions: { radialBar: { hollow: { size: '62%' }, dataLabels: { value: { fontSize: '26px', fontWeight: 800, formatter: (v) => `${Number(v).toFixed(1)}%` } } } },
              })}
              series={[Number(s.acceptanceRate || 0)]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Vendor / Shop Statuses" isLoading={isLoading} isEmpty={!(data?.shopStatuses || []).length} height={280}>
            <ApexChart type="donut" height={265} options={buildChartOptions(theme, { chart: { type: 'donut' }, labels: (data?.shopStatuses || []).map((x) => titleCase(x.label)), legend: { position: 'bottom' } })} series={(data?.shopStatuses || []).map((x) => x.count)} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Experience Distribution" isLoading={isLoading} isEmpty={!(data?.experienceDistribution || []).length} height={280}>
            <ApexChart type="bar" height={265} options={buildChartOptions(theme, { chart: { type: 'bar' }, colors: ['#8B5CF6'], plotOptions: { bar: { horizontal: true, borderRadius: 4 } }, xaxis: { categories: (data?.experienceDistribution || []).map((x) => x.label) } })} series={[{ name: 'Pandits', data: (data?.experienceDistribution || []).map((x) => x.count) }]} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}><ChartCard title="Most Bookings" isLoading={isLoading} isEmpty={!(data?.mostBookings || []).length} height={300}><PanditTable rows={data?.mostBookings} mode="bookings" /></ChartCard></Grid>
        <Grid size={{ xs: 12, lg: 6 }}><ChartCard title="Highest Revenue" isLoading={isLoading} isEmpty={!(data?.highestRevenue || []).length} height={300}><PanditTable rows={data?.highestRevenue} mode="revenue" /></ChartCard></Grid>
        <Grid size={{ xs: 12, lg: 6 }}><ChartCard title="Top Rated Pandits" isLoading={isLoading} isEmpty={!(data?.topRated || []).length} height={260}><PanditTable rows={data?.topRated} mode="rating" /></ChartCard></Grid>
        <Grid size={{ xs: 12, lg: 6 }}><ChartCard title="Lowest Rated Pandits" isLoading={isLoading} isEmpty={!(data?.lowestRated || []).length} height={260}><PanditTable rows={data?.lowestRated} mode="rating" /></ChartCard></Grid>
      </Grid>
    </Stack>
  );
}
