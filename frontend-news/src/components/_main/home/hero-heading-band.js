'use client';

import React from 'react';
import { Box, Stack, Typography } from '@mui/material';

export default function HeroHeadingBand() {
  return (
    <Box
      sx={{
        width: '100%',
        bgcolor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(232,119,34,0.08)' : '#FBEBDA',
        borderTop: '1px solid',
        borderBottom: '1px solid',
        borderColor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(245,193,115,0.14)' : 'rgba(232,119,34,0.16)'
      }}
    >
      <Box
        sx={{
          maxWidth: '1440px',
          mx: 'auto',
          px: { xs: 2, sm: 3, md: 4, lg: 5 },
          width: '100%'
        }}
      >
        <Stack
          alignItems="center"
          spacing={1}
          sx={{
            py: { xs: 2.75, md: 3.5 },
            textAlign: 'center'
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{
              px: 2,
              py: 0.5,
              borderRadius: 999,
              bgcolor: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'rgba(251, 139, 5, 0.16)'
                  : 'rgba(251, 139, 5, 0.08)',
              border: '1px solid rgba(251, 139, 5, 0.38)'
            }}
          >
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.6,
                textTransform: 'uppercase',
                color: (theme) => (theme.palette.mode === 'dark' ? '#FCD34D' : '#B35C02')
              }}
            >
              Trusted Spiritual Platform • INR ₹ Only
            </Typography>
          </Stack>

          <Typography
            component="h1"
            sx={{
              fontSize: { xs: '1.25rem', sm: '1.55rem', md: '1.9rem' },
              fontWeight: 800,
              lineHeight: 1.25,
              maxWidth: 920,
              color: 'text.primary'
            }}
          >
            Book Pandit Online{' '}
            <Box
              component="span"
              sx={{
                color: (theme) => (theme.palette.mode === 'dark' ? '#F7A94B' : '#B35C02')
              }}
            >
              for Puja &amp; Rituals at Home
            </Box>
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 13.5, md: 15 },
              color: 'text.secondary',
              maxWidth: 600
            }}
          >
            Connect with verified pandits for havan, griha pravesh, satyanarayan puja and more — right at home or live online.
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}
