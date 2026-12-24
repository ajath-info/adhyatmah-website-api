'use client';
import React from 'react';
import { Box, Button, Card, Skeleton, Stack, Typography, alpha } from '@mui/material';
import { FiAlertCircle, FiInbox, FiRefreshCw } from 'react-icons/fi';

export default function ChartCard({
  title,
  subtitle,
  action,
  accentColor,
  isLoading,
  isError,
  errorMessage,
  isEmpty,
  emptyText = 'No data for selected filters',
  onRetry,
  height = 280,
  children,
  sx,
}) {
  const accent = accentColor || '#FB8B05';
  const topStripe = accentColor
    ? `linear-gradient(90deg, ${accentColor} 0%, ${alpha(accentColor, 0.35)} 100%)`
    : 'linear-gradient(90deg, #FB8B05 0%, #EC4899 50%, #7C3AED 100%)';

  return (
    <Card
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: { xs: 2, sm: 2.5 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        border: '1px solid',
        borderColor: (t) => alpha(accent, t.palette.mode === 'dark' ? 0.25 : 0.18),
        background: (t) =>
          t.palette.mode === 'dark'
            ? `linear-gradient(180deg, ${alpha(accent, 0.08)} 0%, ${t.palette.background.paper} 34%)`
            : `linear-gradient(180deg, ${alpha(accent, 0.045)} 0%, #FFFFFF 30%)`,
        boxShadow: (t) =>
          t.palette.mode === 'dark'
            ? '0 6px 24px rgba(0,0,0,0.3)'
            : `0 4px 18px ${alpha(accent, 0.06)}`,
        transition: 'box-shadow 0.22s ease, border-color 0.22s ease',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3.5,
          background: topStripe,
        },
        '&:hover': {
          borderColor: alpha(accent, 0.5),
          boxShadow: (t) =>
            t.palette.mode === 'dark'
              ? `0 10px 30px ${alpha(accent, 0.2)}`
              : `0 10px 28px ${alpha(accent, 0.14)}`,
        },
        ...sx,
      }}
    >
      {(title || action) && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          spacing={1}
          sx={{ mb: 2 }}
        >
          <Stack direction="row" spacing={1.1} alignItems="flex-start" sx={{ minWidth: 0 }}>
            <Box
              sx={{
                mt: 0.65,
                width: 8,
                height: 8,
                borderRadius: '50%',
                flexShrink: 0,
                bgcolor: accent,
                boxShadow: `0 0 0 3px ${alpha(accent, 0.2)}`,
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              {title && (
                <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ letterSpacing: '-0.01em' }}>
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.2 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>
          {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Stack>
      )}

      <Box sx={{ flex: 1, minHeight: isLoading || isError || isEmpty ? Math.min(height, 220) : undefined, display: 'flex', flexDirection: 'column' }}>
        {isLoading ? (
          <Stack spacing={1.5} sx={{ width: '100%', flex: 1, justifyContent: 'center' }}>
            <Skeleton variant="rounded" width="100%" height={Math.max(160, height - 30)} sx={{ borderRadius: 2 }} />
          </Stack>
        ) : isError ? (
          <Stack alignItems="center" justifyContent="center" spacing={1.25} sx={{ flex: 1, py: 4, textAlign: 'center' }}>
            <FiAlertCircle size={28} color="#F43F5E" />
            <Typography variant="body2" color="text.secondary">
              {errorMessage || 'Failed to load analytics'}
            </Typography>
            {onRetry && (
              <Button size="small" variant="outlined" startIcon={<FiRefreshCw size={14} />} onClick={onRetry}>
                Retry
              </Button>
            )}
          </Stack>
        ) : isEmpty ? (
          <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ flex: 1, py: 4, textAlign: 'center' }}>
            <FiInbox size={28} style={{ opacity: 0.4 }} />
            <Typography variant="body2" color="text.secondary">
              {emptyText}
            </Typography>
          </Stack>
        ) : (
          children
        )}
      </Box>
    </Card>
  );
}
