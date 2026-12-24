'use client';
import React from 'react';
import { Alert, Avatar, Chip, Grid, List, ListItem, ListItemAvatar, ListItemText, Stack, Typography } from '@mui/material';
import { FiBell, FiCalendar, FiCreditCard, FiShoppingCart, FiStar, FiUserPlus } from 'react-icons/fi';
import ChartCard from '../chart-card';
import { STATUS_COLORS, fmtDateTime, fmtInr, titleCase } from '../utils';

const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, '');

export default function RealtimeTab({ data, isLoading, isError, onRetry }) {
  return (
    <Stack spacing={2.5}>
      <Alert severity="info" variant="outlined">
        Auto-refreshes every 30s from live MongoDB records (last updated: <b>{data?.generatedAt ? fmtDateTime(data.generatedAt) : '—'}</b>).
        Live Visitors, Support Tickets, and Withdraw Requests have no backing database stream/collection yet and are marked honestly below.
      </Alert>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Latest Orders" isLoading={isLoading} isError={isError} onRetry={onRetry} isEmpty={!(data?.latestOrders || []).length} height={320}>
            <List dense disablePadding>
              {(data?.latestOrders || []).map((o, i) => (
                <ListItem key={o._id} divider={i < 9} disableGutters secondaryAction={<Stack alignItems="flex-end"><Typography variant="body2" fontWeight={700}>{fmtInr(o.total)}</Typography><Chip size="small" label={titleCase(o.status)} color={STATUS_COLORS[o.status] || 'default'} sx={{ height: 18, fontSize: 10 }} /></Stack>}>
                  <ListItemAvatar sx={{ minWidth: 40 }}><Avatar sx={{ width: 32, height: 32, bgcolor: '#1C6BD2' }}><FiShoppingCart size={14} /></Avatar></ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={600} noWrap>{o.orderNo}</Typography>} secondary={`${o.user?.firstName || 'User'} · ${fmtDateTime(o.createdAt)}`} />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Latest Bookings" isLoading={isLoading} isEmpty={!(data?.latestBookings || []).length} height={320}>
            <List dense disablePadding>
              {(data?.latestBookings || []).map((b, i) => (
                <ListItem key={b._id} divider={i < 9} disableGutters secondaryAction={<Stack alignItems="flex-end"><Typography variant="body2" fontWeight={700}>{fmtInr(b.paymentAmount)}</Typography><Chip size="small" label={titleCase(b.status)} color={STATUS_COLORS[b.status] || 'default'} sx={{ height: 18, fontSize: 10 }} /></Stack>}>
                  <ListItemAvatar sx={{ minWidth: 40 }}><Avatar sx={{ width: 32, height: 32, bgcolor: '#FB8B05' }}><FiCalendar size={14} /></Avatar></ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={600} noWrap>{b.poojaType || b.bookingID}</Typography>} secondary={`${b.customer?.firstName || 'User'} · ${fmtDateTime(b.createdAt)}`} />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Latest Payments" isLoading={isLoading} isEmpty={!(data?.latestPayments || []).length} height={320}>
            <List dense disablePadding>
              {(data?.latestPayments || []).map((p, i) => (
                <ListItem key={`${p.type}-${p.id}`} divider={i < 9} disableGutters secondaryAction={<Typography variant="body2" fontWeight={700} color="success.main">{fmtInr(p.amount)}</Typography>}>
                  <ListItemAvatar sx={{ minWidth: 40 }}><Avatar sx={{ width: 32, height: 32, bgcolor: '#10B981' }}><FiCreditCard size={14} /></Avatar></ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={600} noWrap>{p.type}: {p.ref}</Typography>} secondary={`${p.method} · ${fmtDateTime(p.createdAt)}`} />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Latest User Registrations" isLoading={isLoading} isEmpty={!(data?.latestUsers || []).length} height={300}>
            <List dense disablePadding>
              {(data?.latestUsers || []).map((u, i) => (
                <ListItem key={u._id} divider={i < 9} disableGutters secondaryAction={<Chip size="small" label={String(u.deviceType || 'web').toUpperCase()} sx={{ height: 18, fontSize: 10 }} />}>
                  <ListItemAvatar sx={{ minWidth: 40 }}><Avatar sx={{ width: 32, height: 32, bgcolor: '#8B5CF6' }}><FiUserPlus size={14} /></Avatar></ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={600} noWrap>{`${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email}</Typography>} secondary={`${u.city || '—'} · ${fmtDateTime(u.createdAt)}`} />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Latest Reviews (All Types)" isLoading={isLoading} isEmpty={!(data?.latestReviews || []).length} height={300}>
            <List dense disablePadding>
              {(data?.latestReviews || []).map((r, i) => (
                <ListItem key={`${r.type}-${r.id}`} divider={i < 9} disableGutters secondaryAction={<Chip size="small" color="warning" label={`${r.rating} ★`} sx={{ height: 18, fontSize: 10 }} />}>
                  <ListItemAvatar sx={{ minWidth: 40 }}><Avatar sx={{ width: 32, height: 32, bgcolor: '#F59E0B' }}><FiStar size={14} /></Avatar></ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" fontWeight={600} noWrap>{r.type}: {r.target}</Typography>} secondary={`${r.author} · ${fmtDateTime(r.createdAt)}`} />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard title="Notifications" isLoading={isLoading} isEmpty={!(data?.notifications || []).length} height={300}>
            <List dense disablePadding>
              {(data?.notifications || []).map((n, i) => (
                <ListItem key={n._id} divider={i < 9} disableGutters>
                  <ListItemAvatar sx={{ minWidth: 40 }}><Avatar sx={{ width: 32, height: 32, bgcolor: '#0EA5E9' }}><FiBell size={14} /></Avatar></ListItemAvatar>
                  <ListItemText primary={<Typography variant="body2" noWrap>{stripHtml(n.title)}</Typography>} secondary={fmtDateTime(n.createdAt)} />
                </ListItem>
              ))}
            </List>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Live Visitors" isEmpty emptyText="No real-time visitor session stream configured (GA4 is client-side only)." height={150} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Latest Support Tickets" isEmpty emptyText="No support ticket collection exists in MongoDB yet." height={150} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="Latest Withdraw Requests" isEmpty emptyText="No withdrawal request collection exists in MongoDB yet." height={150} />
        </Grid>
      </Grid>
    </Stack>
  );
}
