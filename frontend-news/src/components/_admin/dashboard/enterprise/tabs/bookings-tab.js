'use client';
import React from 'react';
import { Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useTheme } from '@mui/material';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import { buildChartOptions, fmtInr, titleCase } from '../utils';

export default function BookingsTab({ data, isLoading, isError, onRetry }) {
  const theme = useTheme();
  const trend = data?.trend || [];
  const byStatus = data?.byStatus || [];
  const byCity = data?.byCity || [];
  const byState = data?.byState || [];
  const byCategory = data?.byCategory || [];
  const byLanguage = data?.byLanguage || [];
  const byEventType = data?.byEventType || [];
  const byTimeSlot = data?.byTimeSlot || [];
  const peakHours = data?.peakHours || [];
  const wvw = data?.weekdayVsWeekend || [];
  const heatmap = data?.heatmap || [];
  const topPandits = data?.topPandits || [];
  const cancelledCats = data?.mostCancelledCategories || [];
  const funnel = data?.funnel || [];

  const barOpts = (labels, color = '#FB8B05', horizontal = true) =>
    buildChartOptions(theme, {
      chart: { type: 'bar' },
      colors: [color],
      plotOptions: { bar: { horizontal, borderRadius: 5, barHeight: '62%' } },
      xaxis: { categories: labels },
      legend: { show: false },
    });

  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, lg: 8 }}>
        <ChartCard title="Bookings Trend" subtitle={`${data?.total || 0} bookings in period`} isLoading={isLoading} isError={isError} onRetry={onRetry} isEmpty={!trend.length} height={310}>
          <ApexChart
            type="line"
            height={295}
            options={buildChartOptions(theme, { chart: { type: 'line' }, xaxis: { categories: trend.map((t) => t.label) }, colors: ['#FB8B05'] })}
            series={[{ name: 'Bookings', data: trend.map((t) => t.value) }]}
          />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 4 }}>
        <ChartCard title="Bookings by Status" isLoading={isLoading} isEmpty={!byStatus.length} height={310}>
          <ApexChart
            type="donut"
            height={295}
            options={buildChartOptions(theme, {
              chart: { type: 'donut' },
              labels: byStatus.map((s) => titleCase(s.label)),
              legend: { position: 'bottom' },
            })}
            series={byStatus.map((s) => s.count)}
          />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <ChartCard title="Bookings by City" isLoading={isLoading} isEmpty={!byCity.length} height={300}>
          <ApexChart type="bar" height={285} options={barOpts(byCity.map((x) => x.label), '#1C6BD2')} series={[{ name: 'Bookings', data: byCity.map((x) => x.count) }]} />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <ChartCard title="Bookings by State" isLoading={isLoading} isEmpty={!byState.length} height={300}>
          <ApexChart type="bar" height={285} options={barOpts(byState.map((x) => x.label), '#10B981')} series={[{ name: 'Bookings', data: byState.map((x) => x.count) }]} />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <ChartCard title="Bookings by Category (Puja Type)" isLoading={isLoading} isEmpty={!byCategory.length} height={320}>
          <ApexChart type="bar" height={305} options={barOpts(byCategory.map((x) => x.label), '#FB8B05')} series={[{ name: 'Bookings', data: byCategory.map((x) => x.count) }]} />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <ChartCard title="Bookings by Event Type / Package" isLoading={isLoading} isEmpty={!byEventType.length} height={320}>
          <ApexChart type="bar" height={305} options={barOpts(byEventType.map((x) => x.label), '#8B5CF6')} series={[{ name: 'Bookings', data: byEventType.map((x) => x.count) }]} />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, md: 4 }}>
        <ChartCard title="Bookings by Language" isLoading={isLoading} isEmpty={!byLanguage.length} height={280}>
          <ApexChart
            type="pie"
            height={265}
            options={buildChartOptions(theme, { chart: { type: 'pie' }, labels: byLanguage.map((x) => x.label), legend: { position: 'bottom' } })}
            series={byLanguage.map((x) => x.count)}
          />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, md: 4 }}>
        <ChartCard title="Bookings by Time Slot (IST)" isLoading={isLoading} isEmpty={!byTimeSlot.some((x) => x.count > 0)} height={280}>
          <ApexChart
            type="radar"
            height={265}
            options={buildChartOptions(theme, { chart: { type: 'radar' }, xaxis: { categories: byTimeSlot.map((x) => x.label.split(' ')[0]) }, colors: ['#FB8B05'] })}
            series={[{ name: 'Bookings', data: byTimeSlot.map((x) => x.count) }]}
          />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, md: 4 }}>
        <ChartCard title="Weekday vs Weekend" isLoading={isLoading} isEmpty={!wvw.some((x) => x.count > 0)} height={280}>
          <ApexChart
            type="donut"
            height={265}
            options={buildChartOptions(theme, { chart: { type: 'donut' }, labels: wvw.map((x) => x.label), colors: ['#1C6BD2', '#FB8B05'], legend: { position: 'bottom' } })}
            series={wvw.map((x) => x.count)}
          />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <ChartCard title="Peak Booking Hours (IST)" isLoading={isLoading} isEmpty={!peakHours.some((x) => x.count > 0)} height={290}>
          <ApexChart type="bar" height={275} options={barOpts(peakHours.map((x) => x.hour), '#0EA5E9', false)} series={[{ name: 'Bookings', data: peakHours.map((x) => x.count) }]} />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <ChartCard title="Booking Funnel" isLoading={isLoading} isEmpty={!funnel.some((x) => x.count > 0)} height={290}>
          <ApexChart
            type="bar"
            height={275}
            options={buildChartOptions(theme, {
              chart: { type: 'bar' },
              plotOptions: { bar: { horizontal: true, isFunnel: true, borderRadius: 5 } },
              xaxis: { categories: funnel.map((x) => x.stage) },
              dataLabels: { enabled: true, style: { colors: ['#fff'] } },
              colors: ['#10B981'],
            })}
            series={[{ name: 'Bookings', data: funnel.map((x) => x.count) }]}
          />
        </ChartCard>
      </Grid>

      <Grid size={12}>
        <ChartCard title="Booking Heatmap (Day × Hour, IST)" subtitle="Darker orange indicates higher demand" isLoading={isLoading} isEmpty={!heatmap.length} height={310}>
          <ApexChart
            type="heatmap"
            height={290}
            options={buildChartOptions(theme, {
              chart: { type: 'heatmap' },
              colors: ['#FB8B05'],
              plotOptions: {
                heatmap: {
                  shadeIntensity: 0.75,
                  radius: 3,
                  colorScale: {
                    ranges: [
                      { from: 0, to: 0, name: 'None', color: theme.palette.mode === 'dark' ? '#1E293B' : '#F1F5F9' },
                      { from: 1, to: 2, name: 'Low', color: '#FED7AA' },
                      { from: 3, to: 5, name: 'Medium', color: '#FB923C' },
                      { from: 6, to: 999, name: 'Peak', color: '#EA580C' },
                    ],
                  },
                },
              },
            })}
            series={heatmap}
          />
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 7 }}>
        <ChartCard title="Top Pandits (by Bookings)" isLoading={isLoading} isEmpty={!topPandits.length} height={300}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Pandit</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Completed</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Cancelled</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Revenue</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topPandits.map((p) => (
                  <TableRow key={p.id} hover>
                    <TableCell><Typography variant="body2" fontWeight={600}>{p.name}</Typography></TableCell>
                    <TableCell align="right">{p.bookings}</TableCell>
                    <TableCell align="right">{p.completed}</TableCell>
                    <TableCell align="right">{p.cancelled}</TableCell>
                    <TableCell align="right"><Typography variant="body2" fontWeight={700}>{fmtInr(p.revenue)}</Typography></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 5 }}>
        <ChartCard title="Most Cancelled / Unpaid Categories" isLoading={isLoading} isEmpty={!cancelledCats.length} height={300}>
          <ApexChart type="bar" height={280} options={barOpts(cancelledCats.map((x) => x.label), '#F43F5E')} series={[{ name: 'Count', data: cancelledCats.map((x) => x.count) }]} />
        </ChartCard>
      </Grid>
    </Grid>
  );
}
