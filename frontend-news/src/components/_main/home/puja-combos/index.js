'use client';
import React from 'react';
import Link from 'next/link';
import { Typography, Grid, Stack, Box, Container, Button } from '@mui/material';
import { IoArrowForward } from 'react-icons/io5';
import { GiFireBowl, GiTakeMyMoney } from 'react-icons/gi';
import { FaUserTie, FaBoxOpen } from 'react-icons/fa';
import { RiSecurePaymentFill } from 'react-icons/ri';
import ComboCard from 'src/components/cards/combo';
import { SectionHeader } from '../motion-primitives';

const ORANGE = '#E87722';

function ArrowLine({ direction = 'left' }) {
    return (
        <Box component="svg" viewBox="0 0 46 14" sx={{ width: { xs: 26, sm: 36, md: 42 }, height: 14, display: { xs: 'none', sm: 'block' }, transform: direction === 'right' ? 'scaleX(-1)' : 'none' }}>
            <line x1="0" y1="7" x2="34" y2="7" stroke={ORANGE} strokeWidth="2" />
            <path d="M28 1.5 L37 7 L28 12.5" fill="none" stroke={ORANGE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Box>
    );
}

const HIGHLIGHTS = [
    { icon: FaUserTie, title: 'Verified Pandit Ji', sub: 'Experienced & Trusted' },
    { icon: GiFireBowl, title: 'Complete Puja Service', sub: 'As per Vedic Rituals' },
    { icon: FaBoxOpen, title: 'Puja Samagri Kit', sub: 'All Essential Items' },
    { icon: GiTakeMyMoney, title: 'Better Value', sub: 'Save More With Combos' },
    { icon: RiSecurePaymentFill, title: 'Secure Payments', sub: 'Safe & Hassle-Free Booking' }
];

/* combos: array of active, homepage-featured combos (see cards/combo for shape) */
export default function PujaCombosSection({ combos }) {
    const list = Array.isArray(combos) ? combos : [];
    return (
        <Container maxWidth="xl" disableGutters>
            <Stack gap={3}>
                <SectionHeader
                    eyebrow="All-In-One Packages"
                    title="Complete"
                    accent="Puja Combos"
                    subtitle="Verified Pandit Ji + complete Vedic samagri kit delivered in one seamless booking."
                    ctaLabel={list.length > 0 ? 'View All Combos' : undefined}
                    ctaHref={list.length > 0 ? '/puja-combos' : undefined}
                    align="left"
                />

                <Grid container spacing={2} justifyContent="center">
                    {HIGHLIGHTS.map(({ icon: Icon, title, sub }) => (
                        <Grid size={{ lg: 2.4, md: 4, sm: 6, xs: 12 }} key={title}>
                            <Stack direction="row" alignItems="center" justifyContent="center" spacing={1.5}>
                                <Stack alignItems="center" justifyContent="center" sx={{ width: { xs: 52, md: 58 }, height: { xs: 52, md: 58 }, borderRadius: '50%', background: (t) => t.palette.mode === 'dark' ? 'rgba(232,119,34,0.18)' : 'linear-gradient(135deg, #fff1e3 0%, #fdd9b5 100%)', border: '1.5px solid', borderColor: (t) => t.palette.mode === 'dark' ? 'rgba(245,158,61,0.4)' : '#f8c796', boxShadow: '0 6px 16px rgba(232,119,34,0.14)', flexShrink: 0 }}>
                                    <Icon size={26} color={ORANGE} />
                                </Stack>
                                <Box>
                                    <Typography sx={{ fontSize: { xs: 14, md: 15 }, fontWeight: 700, lineHeight: 1.25, color: 'text.primary' }}>{title}</Typography>
                                    <Typography sx={{ fontSize: { xs: 12, md: 13 }, color: 'text.secondary' }}>{sub}</Typography>
                                </Box>
                            </Stack>
                        </Grid>
                    ))}
                </Grid>

                {list.length > 0 ? (
                    <Grid container spacing={2}>
                        {list.slice(0, 5).map((combo) => (
                            <Grid size={{ lg: 2.4, md: 4, sm: 6, xs: 12 }} key={combo.id || combo.slug}>
                                <ComboCard combo={combo} />
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    <Typography textAlign="center" color="text.secondary" sx={{ py: 4 }}>
                        Complete Puja Combos are coming soon.
                    </Typography>
                )}

                {list.length > 0 && (
                    <Box sx={{ textAlign: 'center' }}>
                        <Button
                            variant="outlined"
                            color="secondary"
                            endIcon={<IoArrowForward />}
                            component={Link}
                            href="/puja-combos"
                            sx={{
                                '& svg': { transition: 'transform 0.3s ease' },
                                '&:hover': { svg: { transform: 'translateX(4px)' } }
                            }}
                        >
                            View All Combos
                        </Button>
                    </Box>
                )}
            </Stack>
        </Container>
    );
}