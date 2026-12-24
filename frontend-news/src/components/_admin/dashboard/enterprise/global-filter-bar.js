'use client';
import React, { useMemo, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  Popover,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import {
  FiCalendar,
  FiCheck,
  FiChevronDown,
  FiFilter,
  FiRotateCcw,
  FiSearch,
  FiSliders,
  FiX,
} from 'react-icons/fi';
import { titleCase } from './utils';

const DATE_PRESETS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last_7_days', label: 'Last 7 Days' },
  { key: 'last_30_days', label: 'Last 30 Days' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'this_quarter', label: 'This Quarter' },
  { key: 'this_year', label: 'This Year' },
  { key: 'all_time', label: 'All Time' },
  { key: 'custom', label: 'Custom Range' },
];

const fmtShort = (d) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const fmtDayMonth = (d) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

function getPresetRangeSummary(preset, startDate, endDate) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (preset) {
    case 'today':
      return fmtShort(today);
    case 'yesterday': {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      return fmtShort(y);
    }
    case 'last_7_days': {
      const s = new Date(today);
      s.setDate(s.getDate() - 6);
      return `${fmtDayMonth(s)} – ${fmtShort(today)}`;
    }
    case 'last_30_days': {
      const s = new Date(today);
      s.setDate(s.getDate() - 29);
      return `${fmtDayMonth(s)} – ${fmtShort(today)}`;
    }
    case 'this_month': {
      const s = new Date(today.getFullYear(), today.getMonth(), 1);
      return `${fmtDayMonth(s)} – ${fmtShort(today)}`;
    }
    case 'last_month': {
      const s = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const e = new Date(today.getFullYear(), today.getMonth(), 0);
      return `${fmtDayMonth(s)} – ${fmtShort(e)}`;
    }
    case 'this_quarter': {
      const qStartMonth = Math.floor(today.getMonth() / 3) * 3;
      const s = new Date(today.getFullYear(), qStartMonth, 1);
      return `${fmtDayMonth(s)} – ${fmtShort(today)}`;
    }
    case 'this_year': {
      const s = new Date(today.getFullYear(), 0, 1);
      return `${fmtDayMonth(s)} – ${fmtShort(today)}`;
    }
    case 'all_time':
      return 'All recorded data';
    case 'custom':
      if (startDate && endDate) {
        const s = new Date(`${startDate}T00:00:00`);
        const e = new Date(`${endDate}T00:00:00`);
        return `${fmtDayMonth(s)} – ${fmtShort(e)}`;
      }
      if (startDate) return `From ${fmtShort(new Date(`${startDate}T00:00:00`))}`;
      if (endDate) return `Until ${fmtShort(new Date(`${endDate}T00:00:00`))}`;
      return 'Select start & end';
    default:
      return '';
  }
}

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
  const [dateAnchor, setDateAnchor] = useState(null);
  const [showCustomInMenu, setShowCustomInMenu] = useState(false);
  const [draftStart, setDraftStart] = useState(filters.startDate || '');
  const [draftEnd, setDraftEnd] = useState(filters.endDate || '');
  const [customError, setCustomError] = useState('');

  const set = (key) => (val) => onChange({ ...filters, [key]: val });

  const activePresetObj = useMemo(
    () => DATE_PRESETS.find((p) => p.key === filters.preset) || DATE_PRESETS[7],
    [filters.preset]
  );

  const rangeSummary = useMemo(
    () => getPresetRangeSummary(filters.preset, filters.startDate, filters.endDate),
    [filters.preset, filters.startDate, filters.endDate]
  );

  const openDateMenu = (e) => {
    setDraftStart(filters.startDate || '');
    setDraftEnd(filters.endDate || '');
    setCustomError('');
    setShowCustomInMenu(filters.preset === 'custom');
    setDateAnchor(e.currentTarget);
  };

  const closeDateMenu = () => {
    setDateAnchor(null);
    setCustomError('');
  };

  const handleSelectPreset = (key) => {
    if (key === 'custom') {
      setShowCustomInMenu(true);
      setCustomError('');
      return;
    }
    onChange({ ...filters, preset: key, startDate: '', endDate: '' });
    closeDateMenu();
  };

  const handleApplyCustom = () => {
    if (!draftStart || !draftEnd) {
      setCustomError('Please select both start and end dates.');
      return;
    }
    if (draftStart > draftEnd) {
      setCustomError('Start date cannot be after end date.');
      return;
    }
    onChange({ ...filters, preset: 'custom', startDate: draftStart, endDate: draftEnd });
    closeDateMenu();
  };

  const activeKeys = Object.entries(filters).filter(
    ([k, v]) => !['preset', 'startDate', 'endDate', 'search'].includes(k) && v && v !== 'all'
  );
  const activeCount = activeKeys.length + (filters.search ? 1 : 0);
  const isDateOpen = Boolean(dateAnchor);

  return (
    <Paper
      elevation={0}
      className="no-print"
      sx={{
        position: 'sticky',
        top: { xs: 56, sm: 64 },
        zIndex: 20,
        mb: 2,
        px: { xs: 1.5, sm: 2 },
        py: 1.25,
        borderRadius: 3,
        border: '1px solid',
        borderColor: (t) => alpha(t.palette.divider, t.palette.mode === 'dark' ? 0.25 : 0.5),
        bgcolor: (t) =>
          t.palette.mode === 'dark'
            ? alpha('#161C24', 0.9)
            : alpha('#FFFFFF', 0.94),
        backdropFilter: 'blur(12px)',
        boxShadow: (t) =>
          t.palette.mode === 'dark'
            ? '0 8px 28px rgba(0,0,0,0.35)'
            : '0 4px 20px rgba(15,23,42,0.05)',
      }}
    >
      {/* Primary Single-Row Toolbar */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        spacing={1.25}
      >
        {/* Date Range Dropdown Trigger */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            color="inherit"
            onClick={openDateMenu}
            aria-haspopup="true"
            aria-expanded={isDateOpen ? 'true' : undefined}
            sx={{
              height: 40,
              px: 1.5,
              borderRadius: 2.25,
              textTransform: 'none',
              justifyContent: 'space-between',
              gap: 1.25,
              borderColor: isDateOpen ? '#FB8B05' : 'divider',
              bgcolor: (t) =>
                isDateOpen
                  ? alpha('#FB8B05', t.palette.mode === 'dark' ? 0.14 : 0.08)
                  : t.palette.mode === 'dark'
                    ? alpha('#FFFFFF', 0.03)
                    : '#F8FAFC',
              boxShadow: isDateOpen ? `0 0 0 3px ${alpha('#FB8B05', 0.16)}` : 'none',
              transition: 'all 150ms ease',
              '&:hover': {
                borderColor: '#FB8B05',
                bgcolor: (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.12 : 0.06),
              },
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  borderRadius: 1.25,
                  bgcolor: alpha('#FB8B05', 0.14),
                  color: '#FB8B05',
                }}
              >
                <FiCalendar size={13} />
              </Box>
              <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1, whiteSpace: 'nowrap' }}>
                {activePresetObj.label}
              </Typography>
              <Divider
                orientation="vertical"
                flexItem
                sx={{ height: 16, alignSelf: 'center', opacity: 0.7, display: { xs: 'none', sm: 'block' } }}
              />
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={500}
                sx={{ lineHeight: 1, whiteSpace: 'nowrap', display: { xs: 'none', sm: 'inline' } }}
              >
                {rangeSummary}
              </Typography>
            </Stack>
            <FiChevronDown
              size={15}
              style={{
                opacity: 0.7,
                transform: isDateOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 160ms ease',
              }}
            />
          </Button>

          {/* Compact mobile date summary */}
          <Typography
            variant="caption"
            color="text.secondary"
            fontWeight={500}
            sx={{ display: { xs: 'inline', sm: 'none' } }}
          >
            {rangeSummary}
          </Typography>
        </Box>

        {/* Date Range Popover Menu */}
        <Popover
          open={isDateOpen}
          anchorEl={dateAnchor}
          onClose={closeDateMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                width: showCustomInMenu ? { xs: 290, sm: 440 } : 250,
                borderRadius: 2.75,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: (t) =>
                  t.palette.mode === 'dark'
                    ? '0 20px 50px rgba(0,0,0,0.55)'
                    : '0 14px 40px rgba(15,23,42,0.14)',
                overflow: 'hidden',
              },
            },
          }}
        >
          <Stack direction={{ xs: 'column', sm: showCustomInMenu ? 'row' : 'column' }}>
            {/* Presets Column */}
            <Box
              sx={{
                p: 1,
                width: { xs: '100%', sm: showCustomInMenu ? 185 : '100%' },
                borderRight: { sm: showCustomInMenu ? '1px solid' : 'none' },
                borderBottom: { xs: showCustomInMenu ? '1px solid' : 'none', sm: 'none' },
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ px: 1.25, py: 0.75, display: 'block', letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: 10.5 }}
              >
                Date Range
              </Typography>
              <Stack spacing={0.25}>
                {DATE_PRESETS.map((p) => {
                  const selected =
                    p.key === 'custom' ? showCustomInMenu || filters.preset === 'custom' : filters.preset === p.key && !showCustomInMenu;
                  return (
                    <Box
                      key={p.key}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectPreset(p.key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectPreset(p.key);
                        }
                      }}
                      sx={{
                        px: 1.25,
                        py: 0.85,
                        borderRadius: 1.75,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: 13,
                        fontWeight: selected ? 700 : 500,
                        color: selected ? '#FB8B05' : 'text.primary',
                        bgcolor: selected ? alpha('#FB8B05', 0.1) : 'transparent',
                        transition: 'background-color 120ms ease, color 120ms ease',
                        '&:hover': {
                          bgcolor: selected ? alpha('#FB8B05', 0.16) : (t) => alpha(t.palette.text.primary, 0.05),
                        },
                      }}
                    >
                      <span>{p.label}</span>
                      {filters.preset === p.key && <FiCheck size={14} />}
                    </Box>
                  );
                })}
              </Stack>
            </Box>

            {/* Custom Date Inputs Column */}
            {showCustomInMenu && (
              <Stack spacing={1.75} sx={{ p: 2, flex: 1, justifyContent: 'space-between' }}>
                <Stack spacing={1.5}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Custom Range
                  </Typography>
                  <TextField
                    type="date"
                    size="small"
                    fullWidth
                    label="Start Date"
                    InputLabelProps={{ shrink: true }}
                    value={draftStart}
                    onChange={(e) => {
                      setDraftStart(e.target.value);
                      setCustomError('');
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                  <TextField
                    type="date"
                    size="small"
                    fullWidth
                    label="End Date"
                    InputLabelProps={{ shrink: true }}
                    value={draftEnd}
                    onChange={(e) => {
                      setDraftEnd(e.target.value);
                      setCustomError('');
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                  {customError && (
                    <Typography variant="caption" color="error.main">
                      {customError}
                    </Typography>
                  )}
                </Stack>

                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <Button
                    size="small"
                    color="inherit"
                    onClick={closeDateMenu}
                    sx={{ borderRadius: 1.75, textTransform: 'none', fontWeight: 600 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={handleApplyCustom}
                    sx={{
                      borderRadius: 1.75,
                      textTransform: 'none',
                      fontWeight: 700,
                      bgcolor: '#FB8B05',
                      '&:hover': { bgcolor: '#e07b00' },
                    }}
                  >
                    Apply
                  </Button>
                </Stack>
              </Stack>
            )}
          </Stack>
        </Popover>

        {/* Search + Advanced Filters + Reset */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: { md: 1 }, justifyContent: { md: 'flex-end' } }}>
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
              flex: 1,
              maxWidth: { md: 360 },
              '& .MuiOutlinedInput-root': {
                height: 40,
                borderRadius: 2.25,
                bgcolor: (t) => (t.palette.mode === 'dark' ? alpha('#FFFFFF', 0.03) : '#F8FAFC'),
              },
            }}
          />

          <Badge color="warning" badgeContent={activeCount} invisible={activeCount === 0}>
            <Button
              variant={expanded ? 'contained' : 'outlined'}
              size="small"
              startIcon={<FiSliders size={14} />}
              onClick={() => setExpanded((v) => !v)}
              sx={{
                height: 40,
                px: 1.75,
                borderRadius: 2.25,
                whiteSpace: 'nowrap',
                textTransform: 'none',
                fontWeight: 600,
                borderColor: expanded ? '#FB8B05' : 'divider',
                ...(expanded
                  ? { bgcolor: '#FB8B05', color: '#fff', '&:hover': { bgcolor: '#e07b00' } }
                  : { color: 'text.primary', '&:hover': { borderColor: '#FB8B05', bgcolor: alpha('#FB8B05', 0.06) } }),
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
                sx={{
                  height: 40,
                  minWidth: 40,
                  px: 1,
                  borderRadius: 2.25,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <FiRotateCcw size={15} />
              </Button>
            </Tooltip>
          )}
        </Stack>
      </Stack>

      {/* Expanded Enterprise Filter Grid (no phantom spacing when collapsed) */}
      <Collapse in={expanded} unmountOnExit>
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px dashed', borderColor: 'divider' }}>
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
        <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 1.25 }}>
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
    </Paper>
  );
}
