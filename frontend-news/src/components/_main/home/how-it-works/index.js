'use client';

import React from 'react';
import { Box, Container, Paper, Stack, Typography } from '@mui/material';
import { MdEventNote, MdOutlineEventAvailable, MdCheckCircle, MdRateReview } from 'react-icons/md';
import { FaUserCheck } from 'react-icons/fa';
import { GiFireBowl } from 'react-icons/gi';
import { SectionHeader } from '../motion-primitives';

const STEPS = [
  {
    icon: MdEventNote,
    step: 1,
    title: 'Choose Puja',
    subtitle: 'Pick your ritual, online or at home',
    color: '#E87722'
  },
  {
    icon: FaUserCheck,
    step: 2,
    title: 'Select Pandit',
    subtitle: 'Compare verified purohits & language',
    color: '#D97706'
  },
  {
    icon: MdOutlineEventAvailable,
    step: 3,
    title: 'Pick Slot',
    subtitle: 'Choose auspicious date & muhurat',
    color: '#B45309'
  },
  {
    icon: MdCheckCircle,
    step: 4,
    title: 'Confirmation',
    subtitle: 'Instant receipt & Pandit details',
    color: '#059669'
  },
  {
    icon: GiFireBowl,
    step: 5,
    title: 'Puja Performed',
    subtitle: 'Authentic Vedic vidhi at your place',
    color: '#7C3AED'
  },
  {
    icon: MdRateReview,
    step: 6,
    title: 'Share Feedback',
    subtitle: 'Rate your sacred experience',
    color: '#E11D48'
  }
];

export default function HowItWorks({ title = 'How It Works' }) {
  return (
    <Container maxWidth="xl" disableGutters>
      <Stack spacing={3.5}>
        <SectionHeader
          eyebrow="Simple & Transparent"
          title={title}
          accent="in 6 Easy Steps"
          subtitle="From selecting your auspicious muhurat to completing the ritual with complete peace of mind."
        />

        <Box sx={{ position: 'relative' }}>
          {/* Connecting gradient rail on desktop */}
          <Box
            sx={{
              display: { xs: 'none', lg: 'block' },
              position: 'absolute',
              top: 46,
              left: '8%',
              right: '8%',
              height: 3,
              borderRadius: 999,
              background: 'linear-gradient(90deg, #E87722, #D97706, #059669, #7C3AED, #E11D48)',
              opacity: 0.35,
              zIndex: 0
            }}
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, 1fr)',
                sm: 'repeat(3, 1fr)',
                lg: 'repeat(6, 1fr)'
              },
              gap: 2,
              position: 'relative',
              zIndex: 1
            }}
          >
            {STEPS.map(({ icon: Icon, step, title: stepTitle, subtitle, color }) => (
              <Paper
                key={step}
                elevation={0}
                sx={{
                  p: 2.25,
                  borderRadius: 3.5,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1.25,
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    borderColor: color,
                    boxShadow: `0 12px 28px ${color}26`
                  }
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      width: 58,
                      height: 58,
                      borderRadius: 3,
                      bgcolor: `${color}18`,
                      border: `1.5px solid ${color}40`
                    }}
                  >
                    <Icon size={25} color={color} />
                  </Stack>
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      position: 'absolute',
                      top: -7,
                      right: -7,
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      bgcolor: color,
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 800,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                    }}
                  >
                    {step}
                  </Stack>
                </Box>

                <Typography sx={{ fontSize: 14.5, fontWeight: 700, color: 'text.primary', lineHeight: 1.25 }}>
                  {stepTitle}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.45 }}>
                  {subtitle}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Box>
      </Stack>
    </Container>
  );
}
