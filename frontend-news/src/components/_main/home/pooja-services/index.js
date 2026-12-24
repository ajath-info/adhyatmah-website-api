'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Box, Chip, Container, Grid, Stack, Typography } from '@mui/material';
import PoojaCard from 'src/components/cards/service/PoojaCard';
import { SectionHeader } from '../motion-primitives';

const CATEGORY_TABS = [
  { key: 'all', label: 'All Pujas' },
  { key: 'havan', label: 'Havan & Shanti', re: /havan|shanti|graha|rudra|jaap|dosh|navgraha/i },
  { key: 'griha', label: 'Griha & Vastu', re: /griha|vastu|bhoomi|office|business|opening|shuddhi/i },
  { key: 'festival', label: 'Festival & Katha', re: /katha|satyanarayan|diwali|navratri|ganesh|lakshmi|shiv|durga|sunderkand|hanuman|ram/i },
  { key: 'family', label: 'Kids & Family', re: /naamkaran|namkaran|mundan|annaprashan|vivah|marriage|engagement|birthday|godh|janeu/i }
];

export default function PoojaServicesSection({ services = [] }) {
  const [activeTab, setActiveTab] = useState('all');

  const filtered = useMemo(() => {
    const list = Array.isArray(services) ? services : [];
    if (activeTab === 'all') return list.slice(0, 8);
    const tab = CATEGORY_TABS.find((t) => t.key === activeTab);
    if (!tab?.re) return list.slice(0, 8);
    const matched = list.filter((svc) => tab.re.test(String(svc?.name || '')));
    return matched.slice(0, 8);
  }, [services, activeTab]);

  return (
    <Container maxWidth="xl" disableGutters>
      <Stack spacing={3}>
        <SectionHeader
          eyebrow="Authentic Vedic Rituals"
          title="Popular"
          accent="Puja Services"
          subtitle="Transparent INR pricing with experienced Pandits and optional full samagri kits."
          ctaLabel="View All Pujas"
          ctaHref="/offline-puja-services"
          align="left"
        />

        {/* Category Filter Tabs */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {CATEGORY_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Chip
                key={tab.key}
                label={tab.label}
                clickable
                onClick={() => setActiveTab(tab.key)}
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

        <Grid container spacing={2.25}>
          {services?.length > 0 ? (
            filtered.length > 0 ? (
              filtered.map((service, i) => (
                <Grid size={{ lg: 3, md: 4, sm: 6, xs: 12 }} key={service?.id || 'pooja-' + i}>
                  <PoojaCard service={service} isLoading={false} compact />
                </Grid>
              ))
            ) : (
              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 3,
                    border: '1px dashed',
                    borderColor: 'divider'
                  }}
                >
                  <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    No pujas matched this filter on the homepage preview.{' '}
                    <Box
                      component={Link}
                      href="/offline-puja-services"
                      sx={{ color: '#E87722', textDecoration: 'none', fontWeight: 700 }}
                    >
                      Browse all pujas →
                    </Box>
                  </Typography>
                </Box>
              </Grid>
            )
          ) : (
            [...Array(4)].map((_, i) => (
              <Grid size={{ lg: 3, md: 4, sm: 6, xs: 12 }} key={'pooja-skeleton-' + i}>
                <PoojaCard isLoading={true} compact />
              </Grid>
            ))
          )}
        </Grid>
      </Stack>
    </Container>
  );
}
