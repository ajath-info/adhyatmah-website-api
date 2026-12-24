'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Box, Stack, Typography, Button } from '@mui/material';
import Link from 'next/link';
import { IoArrowForward } from 'react-icons/io5';

const SAFFRON = '#E87722';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (event) => setReduced(event.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  return reduced;
}

/**
 * Lightweight IntersectionObserver scroll reveal honoring prefers-reduced-motion.
 */
export function ScrollReveal({
  children,
  delay = 0,
  offsetY = 20,
  duration = 550,
  sx = {}
}) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <Box
      ref={ref}
      sx={{
        opacity: visible ? 1 : 0,
        transform: visible || reduced ? 'none' : `translate3d(0, ${offsetY}px, 0)`,
        transition: reduced
          ? 'none'
          : `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        willChange: visible ? 'auto' : 'opacity, transform',
        ...sx
      }}
    >
      {children}
    </Box>
  );
}

/**
 * Smooth requestAnimationFrame count-up displaying live database values.
 */
export function AnimatedCounter({
  value = 0,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1200
}) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const numericTarget = Number(value) || 0;
  const [display, setDisplay] = useState(numericTarget);
  const startedRef = useRef(false);

  useEffect(() => {
    if (reduced || numericTarget <= 0 || typeof IntersectionObserver === 'undefined') {
      setDisplay(numericTarget);
      return undefined;
    }

    const el = ref.current;
    if (!el) {
      setDisplay(numericTarget);
      return undefined;
    }

    let rafId = 0;
    const animate = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(numericTarget * eased);
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplay(numericTarget);
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [numericTarget, duration, reduced]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString('en-IN');

  return (
    <Box component="span" ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </Box>
  );
}

/**
 * Unified editorial section header with eyebrow pill, accent highlight, and optional CTA.
 */
export function SectionHeader({
  eyebrow,
  title,
  accent,
  subtitle,
  ctaLabel,
  ctaHref,
  align = 'center'
}) {
  const isLeft = align === 'left';

  return (
    <Stack
      direction={{ xs: 'column', md: isLeft ? 'row' : 'column' }}
      alignItems={{ xs: isLeft ? 'flex-start' : 'center', md: isLeft ? 'flex-end' : 'center' }}
      justifyContent="space-between"
      spacing={1.5}
      sx={{ width: '100%' }}
    >
      <Stack
        spacing={1}
        alignItems={isLeft ? 'flex-start' : 'center'}
        sx={{ textAlign: isLeft ? 'left' : 'center', maxWidth: isLeft ? 680 : 720 }}
      >
        {eyebrow && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{
              px: 1.5,
              py: 0.45,
              borderRadius: 999,
              bgcolor: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'rgba(232,119,34,0.16)'
                  : 'rgba(232,119,34,0.09)',
              border: '1px solid',
              borderColor: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'rgba(245,158,61,0.35)'
                  : 'rgba(232,119,34,0.28)'
            }}
          >
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: SAFFRON
              }}
            />
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.4,
                textTransform: 'uppercase',
                color: (theme) => (theme.palette.mode === 'dark' ? '#F7A94B' : '#B35C02')
              }}
            >
              {eyebrow}
            </Typography>
          </Stack>
        )}

        <Typography
          component="h2"
          sx={{
            fontSize: { xs: '1.45rem', sm: '1.75rem', md: '2rem' },
            fontWeight: 800,
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
            color: 'text.primary'
          }}
        >
          {title}{' '}
          {accent && (
            <Box
              component="span"
              sx={{
                background: 'linear-gradient(120deg, #E87722 0%, #D4A017 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              {accent}
            </Box>
          )}
        </Typography>

        {subtitle && (
          <Typography
            sx={{
              fontSize: { xs: 13.5, md: 15 },
              color: 'text.secondary',
              lineHeight: 1.55
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Stack>

      {ctaLabel && ctaHref && (
        <Button
          component={Link}
          href={ctaHref}
          variant="outlined"
          endIcon={<IoArrowForward size={15} />}
          sx={{
            flexShrink: 0,
            borderRadius: 999,
            px: 2.5,
            py: 0.9,
            fontWeight: 700,
            fontSize: 13,
            textTransform: 'none',
            borderColor: 'rgba(232,119,34,0.45)',
            color: (theme) => (theme.palette.mode === 'dark' ? '#F7A94B' : '#B35C02'),
            '& svg': { transition: 'transform 0.25s ease' },
            '&:hover': {
              borderColor: SAFFRON,
              bgcolor: 'rgba(232,119,34,0.08)',
              '& svg': { transform: 'translateX(3px)' }
            }
          }}
        >
          {ctaLabel}
        </Button>
      )}
    </Stack>
  );
}
