'use client';
import React from 'react';
import { Box, Button, Card, Skeleton, Stack, Typography, alpha } from '@mui/material';
import { FiAlertCircle, FiInbox, FiRefreshCw } from 'react-icons/fi';

export default function ChartCard({
  title,
  subtitle,
  action,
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
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        border: '1px solid',
        borderColor: (t) => alpha(t.palette.divider, t.palette.mode === 'dark' ? 0.25 : 0.45),
        bgcolor: 'background.paper',
        boxShadow: (t) =>
          t.palette.mode === 'dark'
            ? '0 4px 24px rgba(0,0,0,0.28)'
            : '0 2px 14px rgba(15,23,42,0.045)',
        transition: 'box-shadow 0.22s ease, border-color 0.22s ease',
        '&:hover': {
          borderColor: (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.35 : 0.45),
          boxShadow: (t) =>
            t.palette.mode === 'dark'
              ? '0 8px 30px rgba(0,0,0,0.4)'
              : '0 8px 26px rgba(15,23,42,0.08)',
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
