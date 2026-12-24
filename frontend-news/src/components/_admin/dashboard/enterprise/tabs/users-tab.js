'use client';
import React from 'react';
import { Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useTheme } from '@mui/material';
import { FiRepeat, FiUserCheck, FiUserPlus, FiUsers, FiUserX } from 'react-icons/fi';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import KpiCard from '../kpi-card';
import { buildChartOptions, fmtInr } from '../utils';

export default function UsersTab({ data, isLoading, isError, onRetry }) {
  const theme = useTheme();
  const s = data?.summary || {};
  const trend = data?.registrationTrend || [];

  const barOpts = (labels, color = '#1C6BD2', horizontal = true) =>
    buildChartOptions(theme, {
      chart: { type: 'bar' },
      colors: [color],
      plotOptions: { bar: { horizontal, borderRadius: 5 } },
      xaxis: { categories: labels },
    });

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}><KpiCard compact isLoading={isLoading} title="Total Users" value={s.totalUsers} color="#1C6BD2" icon={<FiUsers size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}><KpiCard compact isLoading={isLoading} title="New in Period" value={s.newUsers} growth={s.growth} color="#0EA5E9" icon={<FiUserPlus size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}><KpiCard compact isLoading={isLoading} title="Returning Buyers" value={s.returningUsers} color="#10B981" icon={<FiRepeat size={17} />} note={`${s.oneTimeBuyers || 0} one-time`} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}><KpiCard compact isLoading={isLoading} title="Active Users" value={s.activeUsers} color="#FB8B05" icon={<FiUserCheck size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}><KpiCard compact isLoading={isLoading} title="Inactive Users" value={s.inactiveUsers} color="#F43F5E" icon={<FiUserX size={17} />} /></Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <ChartCard title="User Registration Trend" isLoading={isLoading} isError={isError} onRetry={onRetry} isEmpty={!trend.length} height={300}>
            <ApexChart type="area" height={285} options={buildChartOptions(theme, { chart: { type: 'area' }, colors: ['#1C6BD2'], xaxis: { categories: trend.map((x) => x.label) } })} series={[{ name: 'Registrations', data: trend.map((x) => x.value) }]} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard title="Gender Distribution" isLoading={isLoading} isEmpty={!(data?.gender || []).length} height={300}>
            <ApexChart type="donut" height={285} options={buildChartOptions(theme, { chart: { type: 'donut' }, labels: (data?.gender || []).map((x) => x.label), legend: { position: 'bottom' } })} series={(data?.gender || []).map((x) => x.count)} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Age Distribution (from DOB)" isLoading={isLoading} isEmpty={!(data?.ageDistribution || []).length} height={280}>
            <ApexChart type="bar" height={265} options={barOpts((data?.ageDistribution || []).map((x) => x.label), '#8B5CF6', false)} series={[{ name: 'Users', data: (data?.ageDistribution || []).map((x) => x.count) }]} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Device Breakdown" isLoading={isLoading} isEmpty={!(data?.devices || []).length} height={280}>
            <ApexChart type="pie" height={265} options={buildChartOptions(theme, { chart: { type: 'pie' }, labels: (data?.devices || []).map((x) => x.label), legend: { position: 'bottom' } })} series={(data?.devices || []).map((x) => x.count)} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Users by State" isLoading={isLoading} isEmpty={!(data?.byState || []).length} height={290}>
            <ApexChart type="bar" height={275} options={barOpts((data?.byState || []).map((x) => x.label), '#10B981')} series={[{ name: 'Users', data: (data?.byState || []).map((x) => x.count) }]} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Users by City" isLoading={isLoading} isEmpty={!(data?.byCity || []).length} height={290}>
            <ApexChart type="bar" height={275} options={barOpts((data?.byCity || []).map((x) => x.label), '#FB8B05')} series={[{ name: 'Users', data: (data?.byCity || []).map((x) => x.count) }]} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Referral Sources" isLoading={isLoading} isEmpty={!(data?.referralSources || []).length} height={290}>
            <ApexChart type="bar" height={275} options={barOpts((data?.referralSources || []).map((x) => x.label), '#0EA5E9')} series={[{ name: 'Users', data: (data?.referralSources || []).map((x) => x.count) }]} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Highest Spending Customers" isLoading={isLoading} isEmpty={!(data?.topCustomers || []).length} height={300}>
            <TableContainer>
              <Table size="small">
                <TableHead><TableRow><TableCell sx={{ fontWeight: 700 }}>Customer</TableCell><TableCell>City</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>Tx</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>Total Spend</TableCell></TableRow></TableHead>
                <TableBody>
                  {(data?.topCustomers || []).map((c) => (
                    <TableRow key={c.id} hover>
                      <TableCell><Typography variant="body2" fontWeight={600}>{c.name}</Typography></TableCell>
                      <TableCell>{c.city}</TableCell>
                      <TableCell align="right">{c.totalTx}</TableCell>
                      <TableCell align="right"><Typography variant="body2" fontWeight={700}>{fmtInr(c.spend)}</Typography></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Most Active Users" isLoading={isLoading} isEmpty={!(data?.mostActiveUsers || []).length} height={300}>
            <TableContainer>
              <Table size="small">
                <TableHead><TableRow><TableCell sx={{ fontWeight: 700 }}>Customer</TableCell><TableCell align="right">Orders</TableCell><TableCell align="right">Bookings</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell></TableRow></TableHead>
                <TableBody>
                  {(data?.mostActiveUsers || []).map((c) => (
                    <TableRow key={`act-${c.id}`} hover>
                      <TableCell><Typography variant="body2" fontWeight={600}>{c.name}</Typography></TableCell>
                      <TableCell align="right">{c.orders}</TableCell>
                      <TableCell align="right">{c.bookings}</TableCell>
                      <TableCell align="right"><Typography variant="body2" fontWeight={700}>{c.totalTx}</Typography></TableCell>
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
