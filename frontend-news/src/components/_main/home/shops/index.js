'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import {
  Box,
  Button,
  Chip,
  Container,
  Drawer,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { IoArrowForward, IoClose } from 'react-icons/io5';
import { MdCompareArrows } from 'react-icons/md';
import PanditShowcaseCard from '../pandit-showcase-card';
import { SectionHeader } from '../motion-primitives';

const FAVORITES_KEY = 'adhyatmah_favorite_pandits_v1';

const createVendorSlug = (vendor) => {
  if (vendor?.slug) return vendor.slug;
  const cleaned = `${vendor?.firstName || ''}-${vendor?.lastName || ''}`
    .toLowerCase()
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/\./g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || `pandit-${vendor?.id || vendor?._id}`;
};

export default function VendorComponent({ data = [] }) {
  const vendors = useMemo(() => (Array.isArray(data) ? data : []), [data]);
  const [cityFilter, setCityFilter] = useState('All');
  const [favorites, setFavorites] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      if (Array.isArray(saved)) setFavorites(saved);
    } catch {
      // ignore
    }
  }, []);

  const cityTabs = useMemo(() => {
    const map = new Map();
    vendors.forEach((v) => {
      const raw = String(v?.city || '').trim().replace(/\s+/g, ' ');
      if (!raw || raw.includes(',')) return;
      const key = raw.toLowerCase();
      if (!map.has(key)) {
        map.set(key, raw.replace(/\b[a-z]/g, (ch) => ch.toUpperCase()));
      }
    });
    return ['All', ...Array.from(map.values()).slice(0, 6)];
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    if (cityFilter === 'All') return vendors.slice(0, 8);
    return vendors
      .filter((v) => String(v?.city || '').toLowerCase() === cityFilter.toLowerCase())
      .slice(0, 8);
  }, [vendors, cityFilter]);

  const handleToggleFavorite = (id) => {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    toast.success(favorites.includes(id) ? 'Removed from favorites' : 'Saved to favorites');
  };

  const handleToggleCompare = (vendor) => {
    const exists = compareList.some((item) => item.id === vendor.id);
    if (exists) {
      setCompareList(compareList.filter((item) => item.id !== vendor.id));
      return;
    }
    if (compareList.length >= 3) {
      toast.error('You can compare up to 3 Pandits at once.');
      return;
    }
    setCompareList([...compareList, vendor]);
  };

  return (
    <Container maxWidth="xl" disableGutters>
      <Stack spacing={3}>
        <SectionHeader
          eyebrow="Verified Vedic Purohits"
          title="Top Rated"
          accent="Pandit Ji"
          subtitle="Compare experience, languages, live reviews, and starting dakshina before you book."
          ctaLabel="View All Pandits"
          ctaHref="/book-pandit-online"
          align="left"
        />

        {/* City Filter Pills + Compare Button */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5} flexWrap="wrap" useFlexGap>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {cityTabs.map((city) => {
              const active = cityFilter === city;
              return (
                <Chip
                  key={city}
                  label={city}
                  clickable
                  onClick={() => setCityFilter(city)}
                  sx={{
                    fontWeight: 700,
                    fontSize: 12.5,
                    bgcolor: active ? '#E87722' : 'background.paper',
                    color: active ? '#fff' : 'text.primary',
                    border: '1px solid',
                    borderColor: active ? '#E87722' : 'divider',
                    '&:hover': {
                      bgcolor: active ? '#C5651D' : 'rgba(232,119,34,0.08)'
                    }
                  }}
                />
              );
            })}
          </Stack>

          {compareList.length > 0 && (
            <Button
              size="small"
              variant="contained"
              startIcon={<MdCompareArrows size={17} />}
              onClick={() => setCompareOpen(true)}
              sx={{
                borderRadius: 999,
                px: 2.25,
                bgcolor: '#1F140D',
                color: '#fff',
                textTransform: 'none',
                fontWeight: 700,
                '&:hover': { bgcolor: '#3a261a' }
              }}
            >
              Compare Selected ({compareList.length}/3)
            </Button>
          )}
        </Stack>

        {filteredVendors.length > 0 ? (
          <Grid container spacing={2.25}>
            {filteredVendors.map((vendor) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={vendor.id}>
                <PanditShowcaseCard
                  vendor={vendor}
                  isFavorite={favorites.includes(vendor.id)}
                  isCompared={compareList.some((item) => item.id === vendor.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onToggleCompare={handleToggleCompare}
                />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px dashed', borderColor: 'divider' }}>
            <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>
              No Pandits found for {cityFilter}. Try viewing all verified Pandits.
            </Typography>
          </Paper>
        )}
      </Stack>

      {/* Side-by-side Pandit Compare Drawer */}
      <Drawer
        anchor="bottom"
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        PaperProps={{
          sx: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            p: { xs: 2, md: 3.5 },
            maxHeight: '82vh',
            bgcolor: 'background.paper'
          }
        }}
      >
        <Container maxWidth="lg">
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Typography sx={{ fontSize: 18, fontWeight: 800 }}>
              Compare Verified Pandits
            </Typography>
            <IconButton onClick={() => setCompareOpen(false)} aria-label="Close comparison drawer">
              <IoClose size={22} />
            </IconButton>
          </Stack>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, minWidth: 140 }}>Detail</TableCell>
                  {compareList.map((v) => (
                    <TableCell key={v.id} sx={{ fontWeight: 800, minWidth: 180 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <span>
                          {(() => {
                            const raw = `${v.firstName || ''} ${v.lastName || ''}`.replace(/\s+/g, ' ').trim();
                            const words = raw.split(' ').filter((w, i, arr) => i === 0 || w.toLowerCase() !== arr[i - 1].toLowerCase());
                            const cleaned = words.join(' ');
                            if (!cleaned) return 'Pandit Ji';
                            return /^(pandit|pt\.?|acharya|shri|swami)\b/i.test(cleaned) ||
                              /^(आचार्य|पंडित|पं\.?|स्वामी|श्री)(\s|$)/.test(cleaned)
                              ? cleaned
                              : `Pandit ${cleaned}`;
                          })()}
                        </span>
                        <IconButton size="small" onClick={() => handleToggleCompare(v)}>
                          <IoClose size={15} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>City</TableCell>
                  {compareList.map((v) => <TableCell key={v.id}>{v.city || '—'}</TableCell>)}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Experience</TableCell>
                  {compareList.map((v) => <TableCell key={v.id}>{v.experience || '—'}</TableCell>)}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Rating</TableCell>
                  {compareList.map((v) => (
                    <TableCell key={v.id}>
                      {Number(v.rating) > 0 ? `${Number(v.rating).toFixed(1)}/5 (${v.reviewCount})` : 'New'}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Completed Pujas</TableCell>
                  {compareList.map((v) => <TableCell key={v.id}>{v.completedPujas || 0}</TableCell>)}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Starting Price</TableCell>
                  {compareList.map((v) => (
                    <TableCell key={v.id} sx={{ fontWeight: 700, color: '#E87722' }}>
                      {v.minPrice ? `₹${Number(v.minPrice).toLocaleString('en-IN')}` : 'Custom'}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Languages</TableCell>
                  {compareList.map((v) => (
                    <TableCell key={v.id}>
                      {Array.isArray(v.language) ? v.language.join(', ') : v.language || '—'}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell />
                  {compareList.map((v) => (
                    <TableCell key={v.id}>
                      <Button
                        component={Link}
                        href={`/${createVendorSlug(v)}`}
                        variant="contained"
                        size="small"
                        endIcon={<IoArrowForward size={14} />}
                        sx={{
                          borderRadius: 999,
                          textTransform: 'none',
                          fontWeight: 700,
                          bgcolor: '#E87722',
                          color: '#fff',
                          '&:hover': { bgcolor: '#C5651D' }
                        }}
                      >
                        Book Now
                      </Button>
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Container>
      </Drawer>
    </Container>
  );
}
