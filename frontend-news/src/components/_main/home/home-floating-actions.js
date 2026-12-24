'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Fab, GlobalStyles, Paper, Stack, Tooltip, Typography, Zoom } from '@mui/material';
import { BsWhatsapp } from 'react-icons/bs';
import { IoArrowUp } from 'react-icons/io5';
import { GiFireBowl } from 'react-icons/gi';
import { MdComputer, MdStorefront } from 'react-icons/md';

export default function HomeFloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Lift Tawk.to chat bubble cleanly above the mobile sticky booking bar */}
      <GlobalStyles
        styles={{
          '@media (max-width: 899.95px)': {
            'body .widget-visible, body iframe[title*="chat widget" i], body iframe[title*="chat" i]': {
              bottom: '82px !important'
            }
          }
        }}
      />
      {/* Left-side floating actions (avoids Tawk.to chat widget on bottom-right) */}
      <Stack
        spacing={1.25}
        sx={{
          position: 'fixed',
          left: { xs: 14, md: 20 },
          bottom: { xs: 82, md: 22 },
          zIndex: 990
        }}
      >
        <Zoom in={showTop}>
          <Tooltip title="Back to top" placement="right">
            <Fab
              size="small"
              onClick={scrollToTop}
              aria-label="Back to top"
              sx={{
                bgcolor: 'background.paper',
                color: 'text.primary',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 8px 24px rgba(0,0,0,0.16)',
                '&:hover': { bgcolor: '#E87722', color: '#fff', borderColor: '#E87722' }
              }}
            >
              <IoArrowUp size={18} />
            </Fab>
          </Tooltip>
        </Zoom>

        <Tooltip title="WhatsApp Support" placement="right">
          <Fab
            component="a"
            href="https://wa.me/918800828311?text=Namaste%2C%20I%20would%20like%20help%20booking%20a%20Puja%20on%20Adhyatmah"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            size="medium"
            sx={{
              bgcolor: '#25D366',
              color: '#fff',
              boxShadow: '0 10px 26px rgba(37,211,102,0.42)',
              '&:hover': { bgcolor: '#1ebe5a' }
            }}
          >
            <BsWhatsapp size={24} />
          </Fab>
        </Tooltip>
      </Stack>

      {/* Mobile Sticky Bottom Quick Booking Bar */}
      <Paper
        elevation={8}
        sx={{
          display: { xs: 'flex', md: 'none' },
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 995,
          px: 1.5,
          pt: 1,
          pb: 'calc(10px + env(safe-area-inset-bottom, 0px))',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: (t) =>
            t.palette.mode === 'dark' ? 'rgba(20,14,10,0.96)' : 'rgba(255,255,255,0.96)',
          backdropFilter: 'blur(14px)',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1
        }}
      >
        <Box
          component={Link}
          href="/book-pandit-online"
          sx={{
            flex: 1.35,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.75,
            py: 1.15,
            px: 1.25,
            borderRadius: 999,
            bgcolor: '#E87722',
            color: '#fff',
            textDecoration: 'none',
            boxShadow: '0 6px 18px rgba(232,119,34,0.38)'
          }}
        >
          <GiFireBowl size={17} />
          <Typography sx={{ fontSize: 12.5, fontWeight: 800, whiteSpace: 'nowrap' }}>
            Book Puja
          </Typography>
        </Box>

        <Box
          component={Link}
          href="/online-puja-services"
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.6,
            py: 1.1,
            px: 1,
            borderRadius: 999,
            border: '1px solid',
            borderColor: 'divider',
            color: 'text.primary',
            textDecoration: 'none'
          }}
        >
          <MdComputer size={16} color="#E87722" />
          <Typography sx={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
            Online
          </Typography>
        </Box>

        <Box
          component={Link}
          href="/products"
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.6,
            py: 1.1,
            px: 1,
            borderRadius: 999,
            border: '1px solid',
            borderColor: 'divider',
            color: 'text.primary',
            textDecoration: 'none'
          }}
        >
          <MdStorefront size={16} color="#E87722" />
          <Typography sx={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
            Store
          </Typography>
        </Box>
      </Paper>
    </>
  );
}
