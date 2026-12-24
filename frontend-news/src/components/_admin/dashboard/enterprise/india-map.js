'use client';
import React, { useMemo, useState } from 'react';
import indiaMap from '@svg-maps/india';
import {
  Box,
  Chip,
  Grid,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import ChartCard from './chart-card';
import { fmtCompactInr, fmtInr, fmtNum } from './utils';

const METRICS = [
  { key: 'totalRevenue', label: 'Revenue', format: 'currency', color: '#FB8B05', scale: ['#FEF3C7', '#FDBA74', '#FB8B05', '#EA580C'] },
  { key: 'bookings', label: 'Bookings', format: 'number', color: '#2563EB', scale: ['#E0F2FE', '#7DD3FC', '#0EA5E9', '#2563EB'] },
  { key: 'orders', label: 'Orders', format: 'number', color: '#059669', scale: ['#D1FAE5', '#6EE7B7', '#10B981', '#059669'] },
  { key: 'users', label: 'Users', format: 'number', color: '#7C3AED', scale: ['#EDE9FE', '#C4B5FD', '#8B5CF6', '#7C3AED'] },
  { key: 'pandits', label: 'Pandits', format: 'number', color: '#D97706', scale: ['#FEF3C7', '#FCD34D', '#F59E0B', '#D97706'] },
  { key: 'vendors', label: 'Vendors', format: 'number', color: '#DB2777', scale: ['#FCE7F3', '#F9A8D4', '#EC4899', '#DB2777'] },
];

const normalizeKey = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\s+/g, ' ')
    .trim();

export default function IndiaGeoMap({ states = [], isLoading, isError, onRetry, selectedState, onSelectState }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [metric, setMetric] = useState('totalRevenue');
  const [hovered, setHovered] = useState(null);

  const metricDef = METRICS.find((m) => m.key === metric) || METRICS[0];
  const stateLookup = useMemo(() => {
    const map = new Map();
    for (const s of states) map.set(normalizeKey(s.state), s);
    return map;
  }, [states]);

  const maxVal = useMemo(
    () => Math.max(1, ...states.filter((s) => s.state !== 'Unknown').map((s) => Number(s[metric] || 0))),
    [states, metric]
  );

  const getFill = (name) => {
    const row = stateLookup.get(normalizeKey(name));
    const val = Number(row?.[metric] || 0);
    if (selectedState && normalizeKey(selectedState) === normalizeKey(name)) return isDark ? '#38BDF8' : '#1E1B4B';
    if (val <= 0) return isDark ? '#273444' : '#E2E8F0';
    const ratio = Math.min(1, Math.sqrt(val / maxVal));
    if (ratio < 0.25) return isDark ? alpha(metricDef.scale[2], 0.38) : metricDef.scale[0];
    if (ratio < 0.5) return isDark ? alpha(metricDef.scale[2], 0.62) : metricDef.scale[1];
    if (ratio < 0.75) return metricDef.scale[2];
    return metricDef.scale[3];
  };

  const formatMetric = (v) => (metricDef.format === 'currency' ? fmtInr(v) : fmtNum(v));
  const sorted = useMemo(
    () => [...states].sort((a, b) => Number(b[metric] || 0) - Number(a[metric] || 0)),
    [states, metric]
  );

  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, lg: 7 }}>
        <ChartCard
          title="Interactive India Map"
          subtitle="Click any state to filter the entire dashboard"
          accentColor={metricDef.color}
          isLoading={isLoading}
          isError={isError}
          onRetry={onRetry}
          height={460}
          action={
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {METRICS.map((m) => (
                <Chip
                  key={m.key}
                  size="small"
                  label={m.label}
                  clickable
                  onClick={() => setMetric(m.key)}
                  sx={{
                    fontSize: 11,
                    fontWeight: metric === m.key ? 700 : 500,
                    bgcolor: metric === m.key ? m.color : alpha(m.color, 0.1),
                    color: metric === m.key ? '#fff' : m.color,
                    '&:hover': { bgcolor: metric === m.key ? m.color : alpha(m.color, 0.2) },
                  }}
                />
              ))}
            </Stack>
          }
        >
          <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Box
              component="svg"
              viewBox={indiaMap.viewBox}
              sx={{
                width: '100%',
                maxWidth: 480,
                height: 'auto',
                '& path': {
                  cursor: 'pointer',
                  stroke: isDark ? '#0F172A' : '#FFFFFF',
                  strokeWidth: 0.75,
                  transition: 'fill 0.2s ease, opacity 0.2s ease',
                },
                '& path:hover': {
                  opacity: 0.85,
                  stroke: '#1C6BD2',
                  strokeWidth: 1.4,
                },
              }}
            >
              {indiaMap.locations.map((loc) => {
                const row = stateLookup.get(normalizeKey(loc.name));
                return (
                  <Tooltip
                    key={loc.id}
                    followCursor
                    title={
                      <Box sx={{ p: 0.5 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {loc.name}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Revenue: {fmtInr(row?.totalRevenue || 0)}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Bookings: {fmtNum(row?.bookings || 0)} · Orders: {fmtNum(row?.orders || 0)}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Users: {fmtNum(row?.users || 0)} · Pandits: {fmtNum(row?.pandits || 0)} · Vendors: {fmtNum(row?.vendors || 0)}
                        </Typography>
                      </Box>
                    }
                  >
                    <path
                      id={loc.id}
                      d={loc.path}
                      fill={getFill(loc.name)}
                      onMouseEnter={() => setHovered(loc.name)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => {
                        if (onSelectState) {
                          onSelectState(
                            selectedState && normalizeKey(selectedState) === normalizeKey(loc.name) ? 'all' : loc.name
                          );
                        }
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Box>

            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mt: 1.5 }}>
              <Typography variant="caption" color="text.secondary">
                Low
              </Typography>
              {metricDef.scale.map((c) => (
                <Box key={c} sx={{ width: 22, height: 8, borderRadius: 1, bgcolor: c }} />
              ))}
              <Typography variant="caption" color="text.secondary">
                High ({metricDef.format === 'currency' ? fmtCompactInr(maxVal) : fmtNum(maxVal)})
              </Typography>
            </Stack>

            {hovered && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75 }}>
                Hovering: <b>{hovered}</b> — {formatMetric(stateLookup.get(normalizeKey(hovered))?.[metric] || 0)}
              </Typography>
            )}
          </Box>
        </ChartCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 5 }}>
        <ChartCard
          title={`State Ranking (${metricDef.label})`}
          subtitle="Click a row to cross-filter dashboard"
          accentColor={metricDef.color}
          isLoading={isLoading}
          isEmpty={!sorted.length}
          height={460}
        >
          <TableContainer sx={{ maxHeight: 450 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>State</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {metricDef.label}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    Share
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sorted.map((row) => {
                  const val = Number(row[metric] || 0);
                  const totalSum = Math.max(1, sorted.reduce((s, r) => s + Number(r[metric] || 0), 0));
                  const pct = (val / totalSum) * 100;
                  const active = selectedState && normalizeKey(selectedState) === normalizeKey(row.state);
                  return (
                    <TableRow
                      key={row.state}
                      hover
                      selected={Boolean(active)}
                      onClick={() => onSelectState && row.state !== 'Unknown' && onSelectState(active ? 'all' : row.state)}
                      sx={{ cursor: row.state !== 'Unknown' ? 'pointer' : 'default' }}
                    >
                      <TableCell>
                        <Typography variant="body2" fontWeight={active ? 700 : 500}>
                          {row.state}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, pct)}
                          sx={{
                            mt: 0.5,
                            height: 4,
                            borderRadius: 2,
                            bgcolor: alpha(metricDef.color, 0.14),
                            '& .MuiLinearProgress-bar': { bgcolor: active ? (isDark ? '#38BDF8' : '#1E1B4B') : metricDef.color },
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={600}>
                          {formatMetric(val)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="caption" color="text.secondary">
                          {pct.toFixed(1)}%
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </ChartCard>
      </Grid>
    </Grid>
  );
}
