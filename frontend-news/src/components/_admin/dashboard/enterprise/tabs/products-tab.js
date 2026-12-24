'use client';
import React from 'react';
import { Chip, Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useTheme } from '@mui/material';
import { FiAlertCircle, FiAlertTriangle, FiBox, FiCheckCircle } from 'react-icons/fi';
import { MdCurrencyRupee } from 'react-icons/md';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import KpiCard from '../kpi-card';
import { buildChartOptions, fmtCompactInr, fmtInr } from '../utils';

export default function ProductsTab({ data, isLoading, isError, onRetry }) {
  const theme = useTheme();
  const s = data?.summary || {};
  const cats = data?.categoryPerformance || [];
  const brands = data?.brandPerformance || [];

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><KpiCard compact isLoading={isLoading} title="Total Products" value={s.totalProducts} color="#1C6BD2" icon={<FiBox size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><KpiCard compact isLoading={isLoading} title="Published" value={s.published} color="#10B981" icon={<FiCheckCircle size={17} />} note={`${s.draft || 0} draft`} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><KpiCard compact isLoading={isLoading} title="Low Stock" value={s.lowStockCount} color="#F59E0B" icon={<FiAlertTriangle size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><KpiCard compact isLoading={isLoading} title="Out of Stock" value={s.outOfStockCount} color="#F43F5E" icon={<FiAlertCircle size={17} />} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}><KpiCard compact isLoading={isLoading} title="Inventory Value" value={s.inventorySaleValue} format="currency" color="#FB8B05" icon={<MdCurrencyRupee size={17} />} note={`MRP: ${fmtCompactInr(s.inventoryRetailValue)}`} /></Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <ChartCard title="Category Inventory Value (Treemap)" isLoading={isLoading} isError={isError} onRetry={onRetry} isEmpty={!cats.length} height={320}>
            <ApexChart
              type="treemap"
              height={300}
              options={buildChartOptions(theme, {
                chart: { type: 'treemap' },
                plotOptions: { treemap: { distributed: true, enableShades: false } },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
                legend: { show: false },
              })}
              series={[{ data: cats.map((c) => ({ x: c.label, y: c.value })) }]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <ChartCard title="Brand Performance" isLoading={isLoading} isEmpty={!brands.length} height={320}>
            <ApexChart
              type="bar"
              height={300}
              options={buildChartOptions(theme, {
                chart: { type: 'bar' },
                colors: ['#8B5CF6'],
                plotOptions: { bar: { horizontal: true, borderRadius: 5 } },
                xaxis: { categories: brands.map((b) => b.label), labels: { formatter: (v) => fmtCompactInr(v) } },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
              })}
              series={[{ name: 'Stock Value', data: brands.map((b) => b.value) }]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Top Selling Products" isLoading={isLoading} isEmpty={!(data?.topSelling || []).length} height={310}>
            <TableContainer>
              <Table size="small">
                <TableHead><TableRow><TableCell sx={{ fontWeight: 700 }}>Product</TableCell><TableCell>Category</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>Sold</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>Stock</TableCell></TableRow></TableHead>
                <TableBody>
                  {(data?.topSelling || []).map((p) => (
                    <TableRow key={p._id} hover>
                      <TableCell><Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>{p.name}</Typography></TableCell>
                      <TableCell>{p.category}</TableCell>
                      <TableCell align="right"><b>{p.sold}</b></TableCell>
                      <TableCell align="right"><Chip size="small" color={p.stockQuantity <= 0 ? 'error' : p.stockQuantity < 30 ? 'warning' : 'success'} label={p.stockQuantity} sx={{ height: 20, fontSize: 11 }} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Least Selling Products" isLoading={isLoading} isEmpty={!(data?.leastSelling || []).length} height={310}>
            <TableContainer>
              <Table size="small">
                <TableHead><TableRow><TableCell sx={{ fontWeight: 700 }}>Product</TableCell><TableCell>Category</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>Sold</TableCell><TableCell align="right" sx={{ fontWeight: 700 }}>Value</TableCell></TableRow></TableHead>
                <TableBody>
                  {(data?.leastSelling || []).map((p) => (
                    <TableRow key={`ls-${p._id}`} hover>
                      <TableCell><Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>{p.name}</Typography></TableCell>
                      <TableCell>{p.category}</TableCell>
                      <TableCell align="right">{p.sold}</TableCell>
                      <TableCell align="right">{fmtInr(p.inventoryValue)}</TableCell>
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
