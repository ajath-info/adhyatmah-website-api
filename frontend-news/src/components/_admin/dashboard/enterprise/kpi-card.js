'use client';
import React, { useEffect, useState } from 'react';
import { Box, Card, Chip, Skeleton, Stack, Tooltip, Typography, alpha } from '@mui/material';
import { FiArrowDownRight, FiArrowUpRight, FiInfo, FiMinus } from 'react-icons/fi';
import ApexChart from './apex-chart';
import { fmtInr, fmtNum, fmtPct } from './utils';

function useAnimatedValue(target, enabled = true) {
  const numeric = Number(target);
  const [display, setDisplay] = useState(Number.isFinite(numeric) ? numeric : 0);

  useEffect(() => {
    if (!enabled || !Number.isFinite(numeric)) {
      setDisplay(Number.isFinite(numeric) ? numeric : 0);
      return undefined;
    }
    const startVal = 0;
    const duration = 550;
    const startTime = performance.now();
    let rafId;
    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startVal + (numeric - startVal) * eased);
      if (progress < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [numeric, enabled]);

  return display;
}

export default function KpiCard({
  title,
  value,
  prev,
  growth,
  spark,
  icon,
  color = '#FB8B05',
  format = 'number', // 'currency' | 'number' | 'percent' | 'rating'
  note,
  unsupported = false,
  isLoading = false,
  onClick,
  compact = false,
}) {
  const animated = useAnimatedValue(unsupported ? 0 : value, !isLoading && !unsupported);

  const renderValue = () => {
    if (unsupported || value === null || value === undefined) return 'N/A';
    if (format === 'currency') return fmtInr(animated);
    if (format === 'percent') return fmtPct(animated);
    if (format === 'rating') return `${Number(animated).toFixed(2)} ★`;
    return fmtNum(Math.round(animated));
  };

  const renderPrev = () => {
    if (unsupported) return note || 'Not tracked in DB';
    if (note) return note;
    if (prev === undefined || prev === null) return null;
    const formatted =
      format === 'currency' ? fmtInr(prev) : format === 'percent' ? fmtPct(prev) : fmtNum(prev);
    return `Prev: ${formatted}`;
  };

  const growthNum = growth !== null && growth !== undefined ? Number(growth) : null;
  const isUp = growthNum !== null && growthNum > 0;
  const isDown = growthNum !== null && growthNum < 0;

  const sparkOptions = {
    chart: { type: 'area', sparkline: { enabled: true }, animations: { enabled: true, speed: 400 } },
    stroke: { curve: 'smooth', width: 2 },
    colors: [color],
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.36, opacityTo: 0.02, stops: [0, 100] },
    },
    tooltip: { enabled: false },
  };

  return (
    <Card
      elevation={0}
      onClick={onClick}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: compact ? 1.75 : 2.15,
        height: '100%',
        borderRadius: 3,
        cursor: onClick ? 'pointer' : 'default',
        border: '1px solid',
        borderColor: (t) => alpha(t.palette.divider, t.palette.mode === 'dark' ? 0.25 : 0.45),
        bgcolor: 'background.paper',
        boxShadow: (t) =>
          t.palette.mode === 'dark'
            ? '0 4px 20px rgba(0,0,0,0.28)'
            : '0 2px 12px rgba(15,23,42,0.04)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
        '&:before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          bgcolor: unsupported ? 'text.disabled' : color,
          opacity: unsupported ? 0.3 : 0.85,
        },
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: alpha(color, 0.55),
          boxShadow: (t) =>
            t.palette.mode === 'dark'
              ? `0 10px 26px ${alpha(color, 0.16)}`
              : `0 10px 26px ${alpha(color, 0.12)}`,
        },
      }}
    >
      <Stack spacing={compact ? 1 : 1.25} sx={{ height: '100%', justifyContent: 'space-between' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Typography
            variant="caption"
            fontWeight={600}
            color="text.secondary"
            sx={{ textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.2 }}
          >
            {isLoading ? <Skeleton width={90} /> : title}
          </Typography>
          <Box
            sx={{
              width: compact ? 32 : 36,
              height: compact ? 32 : 36,
              borderRadius: 2,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(unsupported ? '#64748B' : color, 0.12),
              color: unsupported ? 'text.disabled' : color,
            }}
          >
            {icon}
          </Box>
        </Stack>

        <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={1}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant={compact ? 'h6' : 'h5'}
              fontWeight={800}
              sx={{
                letterSpacing: '-0.02em',
                color: unsupported ? 'text.disabled' : 'text.primary',
                fontSize: compact ? { xs: '1.05rem', sm: '1.18rem' } : { xs: '1.25rem', sm: '1.42rem' },
                lineHeight: 1.2,
              }}
              noWrap
            >
              {isLoading ? <Skeleton width={88} height={28} /> : renderValue()}
            </Typography>
          </Box>

          {!isLoading && !unsupported && Array.isArray(spark) && spark.length > 1 && (
            <Box sx={{ width: 72, height: 34, flexShrink: 0 }}>
              <ApexChart type="area" height={34} width={72} options={sparkOptions} series={[{ data: spark }]} />
            </Box>
          )}
        </Stack>

        {isLoading ? (
          <Skeleton width={110} height={20} />
        ) : (
          <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
            {unsupported ? (
              <Tooltip title={note || 'This metric requires a dedicated database collection not present yet.'}>
                <Chip
                  size="small"
                  icon={<FiInfo size={12} />}
                  label="Not tracked"
                  variant="outlined"
                  sx={{ height: 20, fontSize: 10.5, fontWeight: 600 }}
                />
              </Tooltip>
            ) : (
              growthNum !== null && (
                <Chip
                  size="small"
                  icon={
                    isUp ? <FiArrowUpRight size={12} /> : isDown ? <FiArrowDownRight size={12} /> : <FiMinus size={12} />
                  }
                  label={`${growthNum > 0 ? '+' : ''}${growthNum}%`}
                  sx={{
                    height: 20,
                    fontSize: 11,
                    fontWeight: 700,
                    bgcolor: isUp
                      ? alpha('#10B981', 0.14)
                      : isDown
                        ? alpha('#F43F5E', 0.14)
                        : alpha('#64748B', 0.12),
                    color: isUp ? '#059669' : isDown ? '#E11D48' : 'text.secondary',
                    '& .MuiChip-icon': { color: 'inherit', ml: 0.5 },
                  }}
                />
              )
            )}
            {!unsupported && renderPrev() && (
              <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize: 11 }}>
                {renderPrev()}
              </Typography>
            )}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}
