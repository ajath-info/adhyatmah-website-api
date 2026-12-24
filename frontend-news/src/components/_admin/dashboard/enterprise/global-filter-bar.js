'use client';
import React, { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Chip,
  Collapse,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import { FiFilter, FiRotateCcw, FiSearch, FiSliders, FiX } from 'react-icons/fi';
import { titleCase } from './utils';

const DATE_PRESETS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last_7_days', label: 'Last 7D' },
  { key: 'last_30_days', label: 'Last 30D' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'this_quarter', label: 'Quarter' },
  { key: 'this_year', label: 'This Year' },
  { key: 'all_time', label: 'All Time' },
  { key: 'custom', label: 'Custom' },
];

export const DEFAULT_FILTERS = {
  preset: 'this_year',
  startDate: '',
  endDate: '',
  city: 'all',
  state: 'all',
  country: 'all',
  category: 'all',
  bookingType: 'all',
  bookingStatus: 'all',
  orderStatus: 'all',
  paymentStatus: 'all',
  paymentMethod: 'all',
  pandit: 'all',
  vendor: 'all',
  user: 'all',
  eventType: 'all',
  language: 'all',
  device: 'all',
  source: 'all',
  coupon: 'all',
  referral: 'all',
  search: '',
};

function SelectFilter({ label, value, onChange, options, disabled = false, tooltip }) {
  const control = (
    <TextField
      select
      fullWidth
      size="small"
      label={label}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
    >
      <MenuItem value="all">All</MenuItem>
      {(options || []).map((opt) => {
        const val = typeof opt === 'object' ? opt._id || opt.value : opt;
        const lbl = typeof opt === 'object' ? opt.name || opt.label : titleCase(opt);
        return (
          <MenuItem key={String(val)} value={String(val)}>
            {lbl}
          </MenuItem>
        );
      })}
    </TextField>
  );
  return tooltip ? <Tooltip title={tooltip}>{control}</Tooltip> : control;
}

export default function GlobalFilterBar({ filters, onChange, onReset, meta = {} }) {
  const [expanded, setExpanded] = useState(false);

  const set = (key) => (val) => onChange({ ...filters, [key]: val });

  const activeKeys = Object.entries(filters).filter(
    ([k, v]) => !['preset', 'startDate', 'endDate', 'search'].includes(k) && v && v !== 'all'
  );
  const activeCount = activeKeys.length + (filters.search ? 1 : 0);

  return (
    <Paper
      elevation={0}
      className="no-print"
      sx={{
        position: 'sticky',
        top: { xs: 56, sm: 64 },
        zIndex: 20,
        mb: 2.5,
        p: { xs: 1.5, sm: 2 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: (t) => alpha(t.palette.divider, t.palette.mode === 'dark' ? 0.25 : 0.45),
        bgcolor: (t) =>
          t.palette.mode === 'dark'
            ? alpha('#161C24', 0.88)
            : alpha('#FFFFFF', 0.9),
        backdropFilter: 'blur(12px)',
        boxShadow: (t) =>
          t.palette.mode === 'dark'
            ? '0 8px 28px rgba(0,0,0,0.35)'
            : '0 6px 24px rgba(15,23,42,0.06)',
      }}
    >
      <Stack spacing={1.5}>
        {/* Top Row: Date Presets + Search + Filter Toggle + Reset */}
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          alignItems={{ xs: 'stretch', lg: 'center' }}
          justifyContent="space-between"
          spacing={1.25}
        >
          <Stack
            direction="row"
            spacing={0.6}
            sx={{
              overflowX: 'auto',
              pb: 0.25,
              '&::-webkit-scrollbar': { height: 4 },
            }}
          >
            {DATE_PRESETS.map((p) => {
              const active = filters.preset === p.key;
              return (
                <Chip
                  key={p.key}
                  label={p.label}
                  size="small"
                  clickable
                  onClick={() => set('preset')(p.key)}
                  sx={{
                    fontWeight: active ? 700 : 500,
                    fontSize: 12,
                    borderRadius: 1.75,
                    bgcolor: active
                      ? '#FB8B05'
                      : (t) => alpha(t.palette.text.primary, 0.05),
                    color: active ? '#fff' : 'text.primary',
                    '&:hover': {
                      bgcolor: active ? '#e07b00' : alpha('#FB8B05', 0.14),
                    },
                  }}
                />
              );
            })}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              size="small"
              placeholder="Search order, booking, city, pandit..."
              value={filters.search}
              onChange={(e) => set('search')(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FiSearch size={15} />
                  </InputAdornment>
                ),
                endAdornment: filters.search ? (
                  <InputAdornment position="end">
                    <FiX size={14} style={{ cursor: 'pointer' }} onClick={() => set('search')('')} />
                  </InputAdornment>
                ) : null,
              }}
              sx={{
                minWidth: { xs: 0, sm: 230 },
                flex: { xs: 1, lg: 'unset' },
                '& .MuiOutlinedInput-root': { borderRadius: 2 },
              }}
            />

            <Badge color="warning" badgeContent={activeCount} invisible={activeCount === 0}>
              <Button
                variant={expanded ? 'contained' : 'outlined'}
                size="small"
                startIcon={<FiSliders size={14} />}
                onClick={() => setExpanded((v) => !v)}
                sx={{
                  borderRadius: 2,
                  whiteSpace: 'nowrap',
                  textTransform: 'none',
                  fontWeight: 600,
                  ...(expanded ? { bgcolor: '#FB8B05', '&:hover': { bgcolor: '#e07b00' } } : {}),
                }}
              >
                Filters
              </Button>
            </Badge>

            {activeCount > 0 && (
              <Tooltip title="Reset all filters">
                <Button
                  size="small"
                  color="inherit"
                  onClick={onReset}
                  sx={{ minWidth: 36, px: 1, borderRadius: 2 }}
                >
                  <FiRotateCcw size={15} />
                </Button>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {/* Custom Date Range */}
        <Collapse in={filters.preset === 'custom'}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ pt: 0.5 }}>
            <TextField
              type="date"
              size="small"
              label="Start Date"
              InputLabelProps={{ shrink: true }}
              value={filters.startDate}
              onChange={(e) => set('startDate')(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              type="date"
              size="small"
              label="End Date"
              InputLabelProps={{ shrink: true }}
              value={filters.endDate}
              onChange={(e) => set('endDate')(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </Stack>
        </Collapse>

        {/* Expanded Enterprise Filter Grid */}
        <Collapse in={expanded}>
          <Box sx={{ pt: 1.5, borderTop: '1px dashed', borderColor: 'divider' }}>
            <Grid container spacing={1.5}>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Country" value={filters.country} onChange={set('country')} options={meta.countries} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="State" value={filters.state} onChange={set('state')} options={meta.states} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="City" value={filters.city} onChange={set('city')} options={meta.cities} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Product Category" value={filters.category} onChange={set('category')} options={meta.categories} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter
                  label="Booking Type"
                  value={filters.bookingType}
                  onChange={set('bookingType')}
                  options={[
                    { value: 'standard', label: 'Standard Puja' },
                    { value: 'combo', label: 'Puja Combo' },
                  ]}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Booking Status" value={filters.bookingStatus} onChange={set('bookingStatus')} options={meta.bookingStatuses} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Order Status" value={filters.orderStatus} onChange={set('orderStatus')} options={meta.orderStatuses} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Payment Status" value={filters.paymentStatus} onChange={set('paymentStatus')} options={meta.paymentStatuses} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Payment Method" value={filters.paymentMethod} onChange={set('paymentMethod')} options={meta.paymentMethods} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Pandit" value={filters.pandit} onChange={set('pandit')} options={meta.pandits} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Vendor / Shop" value={filters.vendor} onChange={set('vendor')} options={meta.vendors} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="User" value={filters.user} onChange={set('user')} options={meta.users} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Event / Puja Type" value={filters.eventType} onChange={set('eventType')} options={meta.eventTypes} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Language" value={filters.language} onChange={set('language')} options={meta.languages} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Device" value={filters.device} onChange={set('device')} options={meta.deviceTypes} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter
                  label="Source"
                  value={filters.source}
                  onChange={set('source')}
                  options={[
                    { value: 'direct', label: 'Direct' },
                    { value: 'referral', label: 'Referral' },
                  ]}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Coupon" value={filters.coupon} onChange={set('coupon')} options={meta.coupons} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter label="Referral Code" value={filters.referral} onChange={set('referral')} options={meta.referrals} />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <SelectFilter
                  label="Subscription"
                  value="all"
                  onChange={() => {}}
                  options={[]}
                  disabled
                  tooltip="No subscription collection exists in the database yet."
                />
              </Grid>
            </Grid>
          </Box>
        </Collapse>

        {/* Active Filter Chips */}
        {activeKeys.length > 0 && (
          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <FiFilter size={12} /> Active:
            </Typography>
            {activeKeys.map(([k, v]) => (
              <Chip
                key={k}
                size="small"
                label={`${titleCase(k)}: ${titleCase(v)}`}
                onDelete={() => set(k)('all')}
                sx={{ height: 22, fontSize: 11, bgcolor: alpha('#FB8B05', 0.12), color: '#C2410C' }}
              />
            ))}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
