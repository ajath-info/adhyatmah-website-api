'use client';

import React from 'react';
import { Box, Paper, Stack, Typography, alpha } from '@mui/material';
import { MdOutlineSupportAgent, MdVerified, MdOutlineAssignmentReturn, MdLockOutline } from 'react-icons/md';
import { RiMoneyRupeeCircleLine } from 'react-icons/ri';
import { TbTruckDelivery } from 'react-icons/tb';

const TRUST_ITEMS = [
  { title: '100% Authentic', description: 'Vedic Products & Samagri', icon: MdVerified },
  { title: 'Carefully Packed', description: 'Safe Pan-India Delivery', icon: TbTruckDelivery },
  { title: 'Easy Returns', description: 'Hassle-Free Refunds', icon: MdOutlineAssignmentReturn },
  { title: 'INR ₹ Payments', description: 'Razorpay & UPI Secured', icon: RiMoneyRupeeCircleLine },
  { title: '256-bit SSL', description: 'Encrypted Checkout', icon: MdLockOutline },
  { title: '24/7 Support', description: 'Dedicated Assistance', icon: MdOutlineSupportAgent }
];

export default function WhyUs() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3.5 },
        borderRadius: 4,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: (t) =>
          t.palette.mode === 'dark'
            ? '0 10px 28px rgba(0,0,0,0.34)'
            : '0 8px 26px rgba(36,21,17,0.05)'
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            lg: 'repeat(6, 1fr)'
          },
          gap: { xs: 2, md: 2.5 }
        }}
      >
        {TRUST_ITEMS.map(({ title, description, icon: Icon }) => (
          <Stack key={title} alignItems="center" textAlign="center" spacing={1}>
            <Stack
              alignItems="center"
              justifyContent="center"
              sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                bgcolor: (t) => alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.18 : 0.1),
                color: '#E87722'
              }}
            >
              <Icon size={23} />
            </Stack>
            <Box>
              <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: 'text.primary', lineHeight: 1.25 }}>
                {title}
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: 'text.secondary', mt: 0.25 }}>
                {description}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Box>
    </Paper>
  );
}
