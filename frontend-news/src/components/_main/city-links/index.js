import Link from 'next/link';
import { Box, Stack, Typography } from '@mui/material';

// Internal links to the four city landing pages. Server-safe (no hooks), so it can be
// dropped into server components such as the blog article page. Anchor text is
// descriptive on purpose — it is the main ranking signal these links pass on.
export const CITY_LINKS = [
    { name: 'Delhi', path: '/pandit-for-puja-at-home-delhi' },
    { name: 'Noida', path: '/pandit-for-puja-at-home-noida' },
    { name: 'Greater Noida', path: '/pandit-for-puja-at-home-greater-noida' },
    { name: 'Ghaziabad', path: '/pandit-for-puja-at-home-ghaziabad' }
];

export default function CityLinks({ title = 'Book a Pandit for Puja at Home in Your City' }) {
    return (
        <Box
            component="nav"
            aria-label="Pandit for puja at home by city"
            sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
        >
            <Typography component="p" sx={{ fontWeight: 700, fontSize: 17, mb: 1.5 }}>
                {title}
            </Typography>
            <Stack direction="row" flexWrap="wrap" useFlexGap gap={1.25}>
                {CITY_LINKS.map((city) => (
                    <Typography
                        key={city.path}
                        component={Link}
                        href={city.path}
                        sx={{
                            px: 1.75,
                            py: 0.7,
                            borderRadius: 999,
                            fontSize: 14,
                            fontWeight: 600,
                            color: '#FB8B05',
                            border: '1px solid rgba(251,139,5,0.35)',
                            textDecoration: 'none',
                            '&:hover': { bgcolor: '#FB8B05', color: '#fff' }
                        }}
                    >
                        Pandit for puja at home in {city.name}
                    </Typography>
                ))}
            </Stack>
        </Box>
    );
}