'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { useRouter } from '@bprogress/next';
import { Box, Stack, Typography } from '@mui/material';
import { MdHomeWork, MdVideocam } from 'react-icons/md';

/**
 * 99pandit-style mode switcher:
 * "Book a Pandit (Home) | Book an E-Puja (Online)"
 */
export default function PujaModeSwitch({
  activeMode = 'offline',
  onChange,
  serviceId,
  searchParamsString = '',
  sx = {}
}) {
  const router = useRouter();

  const handleSelect = (mode) => {
    if (mode === activeMode) return;

    if (onChange) {
      onChange(mode);
      return;
    }

    const query = searchParamsString ? `?${searchParamsString}` : '';

    if (serviceId) {
      if (mode === 'online') {
        router.push(`/online-puja-services/${serviceId}${query}`);
      } else {
        router.push(`/offline-puja-services/${serviceId}${query}`);
      }
    } else {
      if (mode === 'online') {
        router.push(`/online-puja-services${query}`);
      } else {
        router.push(`/offline-puja-services${query}`);
      }
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        my: 3,
        ...sx
      }}
    >
      <Box
        sx={{
          display: 'inline-flex',
          p: '5px',
          bgcolor: '#fff',
          borderRadius: '50px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: '1.5px solid #fed7aa',
          maxWidth: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Offline Home Option */}
        <Box
          component="button"
          type="button"
          onClick={() => handleSelect('offline')}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: { xs: 2, sm: 3 },
            py: { xs: 1, sm: 1.2 },
            borderRadius: '50px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            bgcolor: activeMode === 'offline' ? '#fb8b05' : 'transparent',
            color: activeMode === 'offline' ? '#ffffff' : '#44403c',
            fontWeight: 700,
            fontSize: { xs: 13, sm: 15 },
            boxShadow:
              activeMode === 'offline'
                ? '0 4px 14px rgba(251,139,5,0.35)'
                : 'none',
            '&:hover': {
              bgcolor: activeMode === 'offline' ? '#e27b00' : 'rgba(251,139,5,0.08)'
            }
          }}
        >
          <MdHomeWork size={19} color={activeMode === 'offline' ? '#ffffff' : '#fb8b05'} />
          <Stack direction="row" alignItems="baseline" spacing={0.5}>
            <span>Book a Pandit</span>
            <Typography
              component="span"
              sx={{
                fontSize: { xs: 10, sm: 11 },
                opacity: activeMode === 'offline' ? 0.9 : 0.65,
                fontWeight: 600
              }}
            >
              (Home)
            </Typography>
          </Stack>
        </Box>

        {/* Online Zoom Option */}
        <Box
          component="button"
          type="button"
          onClick={() => handleSelect('online')}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: { xs: 2, sm: 3 },
            py: { xs: 1, sm: 1.2 },
            borderRadius: '50px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            background: activeMode === 'online' ? '#B8400E' : 'transparent',
            color: activeMode === 'online' ? '#ffffff' : '#44403c',
            fontWeight: 700,
            fontSize: { xs: 13, sm: 15 },
            boxShadow:
              activeMode === 'online'
                ? '0 4px 14px rgba(184,64,14,0.35)'
                : 'none',
            '&:hover': {
              background: activeMode === 'online' ? '#9A3409' : 'rgba(184,64,14,0.08)'
            }
          }}
        >
          <MdVideocam size={20} color={activeMode === 'online' ? '#ffffff' : '#B8400E'} />
          <Stack direction="row" alignItems="baseline" spacing={0.5}>
            <span>Book an E-Puja</span>
            <Typography
              component="span"
              sx={{
                fontSize: { xs: 10, sm: 11 },
                opacity: activeMode === 'online' ? 0.9 : 0.65,
                fontWeight: 600
              }}
            >
              (Online)
            </Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

PujaModeSwitch.propTypes = {
  activeMode: PropTypes.oneOf(['offline', 'online']),
  onChange: PropTypes.func,
  serviceId: PropTypes.string,
  searchParamsString: PropTypes.string,
  sx: PropTypes.object
};