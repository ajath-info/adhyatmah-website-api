'use client';
import React from 'react';
import { Avatar, Chip, Grid, List, ListItem, ListItemAvatar, ListItemText, Stack, Typography, useTheme } from '@mui/material';
import { FiAlertTriangle, FiHeart, FiPackage, FiShoppingCart, FiStar } from 'react-icons/fi';
import ApexChart from '../apex-chart';
import ChartCard from '../chart-card';
import KpiCard from '../kpi-card';
import { buildChartOptions, fmtCompactInr, fmtDate, fmtInr } from '../utils';

function ProductMiniList({ items = [], metaFn }) {
  return (
    <List dense disablePadding>
      {items.slice(0, 8).map((p, idx) => (
        <ListItem key={p._id || p.productId || idx} divider={idx < Math.min(items.length, 8) - 1} disableGutters>
          <ListItemAvatar sx={{ minWidth: 48 }}>
            <Avatar variant="rounded" src={p.image || undefined} sx={{ width: 38, height: 38 }}>
              {String(p.name || 'P')[0]}
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={<Typography variant="body2" fontWeight={600} noWrap>{p.name}</Typography>}
            secondary={metaFn(p)}
          />
        </ListItem>
      ))}
    </List>
  );
}

export default function OrdersTab({ data, isLoading, isError, onRetry }) {
  const theme = useTheme();
  const ordersTrend = data?.ordersTrend || [];
  const revenueTrend = data?.revenueTrend || [];
  const topCats = data?.topCategories || [];
  const cart = data?.cartAbandonment || {};

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard compact isLoading={isLoading} title="Orders in Period" value={data?.total || 0} color="#1C6BD2" icon={<FiShoppingCart size={17} />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard compact isLoading={isLoading} title="Products Sold" value={data?.productsSold || 0} color="#10B981" icon={<FiPackage size={17} />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard compact isLoading={isLoading} title="Abandoned Carts" value={cart.usersCount || 0} color="#F59E0B" icon={<FiAlertTriangle size={17} />} note={`Est. ${fmtInr(cart.estimatedValue || 0)}`} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard compact isLoading={isLoading} title="Abandonment Rate" value={cart.abandonmentRate || 0} format="percent" color="#F43F5E" icon={<FiShoppingCart size={17} />} />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Orders Trend" isLoading={isLoading} isError={isError} onRetry={onRetry} isEmpty={!ordersTrend.length} height={290}>
            <ApexChart
              type="bar"
              height={275}
              options={buildChartOptions(theme, { chart: { type: 'bar' }, colors: ['#1C6BD2'], plotOptions: { bar: { borderRadius: 5 } }, xaxis: { categories: ordersTrend.map((x) => x.label) } })}
              series={[{ name: 'Orders', data: ordersTrend.map((x) => x.value) }]}
            />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Order Revenue Trend" isLoading={isLoading} isEmpty={!revenueTrend.length} height={290}>
            <ApexChart
              type="area"
              height={275}
              options={buildChartOptions(theme, {
                chart: { type: 'area' },
                colors: ['#FB8B05'],
                xaxis: { categories: revenueTrend.map((x) => x.label) },
                yaxis: { labels: { formatter: (v) => fmtCompactInr(v) } },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
              })}
              series={[{ name: 'Revenue', data: revenueTrend.map((x) => x.value) }]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Top Product Categories (Revenue)" isLoading={isLoading} isEmpty={!topCats.length} height={290}>
            <ApexChart
              type="bar"
              height={275}
              options={buildChartOptions(theme, {
                chart: { type: 'bar' },
                colors: ['#10B981'],
                plotOptions: { bar: { horizontal: true, borderRadius: 5 } },
                xaxis: { categories: topCats.map((x) => x.label), labels: { formatter: (v) => fmtCompactInr(v) } },
                tooltip: { y: { formatter: (v) => fmtInr(v) } },
              })}
              series={[{ name: 'Revenue', data: topCats.map((x) => x.value) }]}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <ChartCard title="Cart Abandonment Details" subtitle={`${cart.totalItems || 0} unpurchased items in active carts`} isLoading={isLoading} isEmpty={!(cart.topCarts || []).length} height={290}>
            <List dense disablePadding>
              {(cart.topCarts || []).slice(0, 7).map((c, idx) => (
                <ListItem key={c.userId || idx} divider={idx < 6} disableGutters secondaryAction={<Typography variant="body2" fontWeight={700}>{fmtInr(c.estimatedValue)}</Typography>}>
                  <ListItemText primary={<Typography variant="body2" fontWeight={600}>{c.name}</Typography>} secondary={`${c.itemCount} items`} />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Top Selling Products" isLoading={isLoading} isEmpty={!(data?.topSellingProducts || []).length} height={320}>
            <ProductMiniList items={data?.topSellingProducts} metaFn={(p) => `${p.sold} sold · ${fmtInr(p.price)}`} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Low Stock (< 30)" isLoading={isLoading} isEmpty={!(data?.lowStock || []).length} height={320}>
            <ProductMiniList items={data?.lowStock} metaFn={(p) => <Chip size="small" color="warning" label={`${p.stockQuantity} left`} sx={{ height: 18, fontSize: 10.5 }} />} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Out of Stock" isLoading={isLoading} isEmpty={!(data?.outOfStock || []).length} height={320}>
            <ProductMiniList items={data?.outOfStock} metaFn={() => <Chip size="small" color="error" label="Out of stock" sx={{ height: 18, fontSize: 10.5 }} />} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 3 }}>
          <ChartCard title="Recently Added" isLoading={isLoading} isEmpty={!(data?.recentlyAdded || []).length} height={290}>
            <ProductMiniList items={data?.recentlyAdded} metaFn={(p) => fmtDate(p.createdAt)} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 3 }}>
          <ChartCard title="Highest Rated" isLoading={isLoading} isEmpty={!(data?.highestRated || []).length} height={290}>
            <ProductMiniList items={data?.highestRated} metaFn={(p) => <Stack direction="row" spacing={0.5} alignItems="center"><FiStar size={11} color="#F59E0B" /><span>{p.rating} ({p.reviewCount})</span></Stack>} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 3 }}>
          <ChartCard title="Most Liked (No Views DB)" subtitle="Product view tracking not enabled" isLoading={isLoading} isEmpty={!(data?.mostLiked || []).length} height={290}>
            <ProductMiniList items={data?.mostLiked} metaFn={(p) => <Stack direction="row" spacing={0.5} alignItems="center"><FiHeart size={11} color="#F43F5E" /><span>{p.likes} likes</span></Stack>} />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 3 }}>
          <ChartCard title="Most Wishlisted" isLoading={isLoading} isEmpty={!(data?.wishlistedProducts || []).length} height={290}>
            <ProductMiniList items={data?.wishlistedProducts} metaFn={(p) => `${p.count} wishlists`} />
          </ChartCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
