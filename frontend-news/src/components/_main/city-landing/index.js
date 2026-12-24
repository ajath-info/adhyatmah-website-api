import Link from 'next/link';
import { Box, Container, Stack, Typography } from '@mui/material';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';

export default function CityLanding({ city }) {
  const otherCities = [
    { name: 'Delhi', path: '/pandit-for-puja-at-home-delhi' },
    { name: 'Noida', path: '/pandit-for-puja-at-home-noida' },
    { name: 'Greater Noida', path: '/pandit-for-puja-at-home-greater-noida' },
    { name: 'Ghaziabad', path: '/pandit-for-puja-at-home-ghaziabad' }
  ].filter((item) => item.path !== city.path);

  return (
    <Container maxWidth="md" sx={{ pb: { xs: 6, md: 8 } }}>
      <HeaderBreadcrumbs
        heading={city.h1}
        headingComponent="h1"
        headingWrap
        links={[
          { name: 'Home', href: '/' },
          { name: 'Puja Services', href: '/offline-puja-services' },
          { name: city.name }
        ]}
      />

      <Stack spacing={2.25} sx={{ pt: { xs: 3, md: 4 } }}>
        {city.paragraphs.map((paragraph) => (
          <Typography key={paragraph.slice(0, 48)} sx={{ fontSize: 16.5, lineHeight: 1.85, color: 'text.primary' }}>
            {paragraph}
          </Typography>
        ))}

        <Typography component="h2" sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 700, pt: 1 }}>
          {city.sectionTitle}
        </Typography>

        <Stack component="ul" spacing={1.25} sx={{ pl: 2.5, m: 0 }}>
          {city.points.map((point) => (
            <Typography key={point} component="li" sx={{ fontSize: 16, lineHeight: 1.7 }}>
              {point}
            </Typography>
          ))}
        </Stack>

        <Stack direction="row" flexWrap="wrap" gap={2} sx={{ pt: 1 }}>
          <Typography component={Link} href="/book-pandit-online" sx={{ fontWeight: 700, color: 'primary.main' }}>
            Book pandit online
          </Typography>
          <Typography component={Link} href="/offline-puja-services" sx={{ fontWeight: 700, color: 'primary.main' }}>
            View puja services
          </Typography>
        </Stack>

        <Box sx={{ pt: 2 }}>
          <Typography component="h2" sx={{ fontSize: 18, fontWeight: 700, mb: 1 }}>
            Other cities
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={1.5}>
            {otherCities.map((item) => (
              <Typography
                key={item.path}
                component={Link}
                href={item.path}
                sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}
              >
                {item.name}
              </Typography>
            ))}
          </Stack>
        </Box>
      </Stack>
    </Container>
  );
}
