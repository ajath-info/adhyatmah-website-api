// mui
import { Box, Container } from '@mui/material';

// components
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import ProductList from 'src/components/_main/products';
import FilterChips from 'src/components/_main/products/search-params-list';
import { canonicalMeta } from 'src/utils/seo';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;


// SEO
export const metadata = {
  ...canonicalMeta('/products'),
  title: 'Buy Puja Samagri Online in India | Adhyatmah',

  description: 'Buy puja samagri online, including agarbatti, diya, camphor, idols and festival kits. Authentic items for daily worship and home ceremonies across India.',
};

export default async function Listing() {
  const res = await fetch(`${baseUrl}/api/products/filters`, {
    next: { revalidate: 60 } // Revalidate every 60 seconds
  });

  const response = await res.json();

  const { data: filters } = response;

  return (
    <Box>
      <Box sx={{ bgcolor: 'background.default' }}>
        <Container maxWidth="xl">
          <HeaderBreadcrumbs
            heading="Buy Puja Samagri Online"
            headingComponent="h1"
            links={[
              {
                name: 'Home',
                href: '/'
              },
              {
                name: 'Products'
              }
            ]}
          />
          <Box>
            <FilterChips />
          </Box>
          <ProductList filters={filters} />
        </Container>
      </Box>
    </Box>
  );
}

// Render per-request (SSR): this page's filter/search components read useSearchParams,
// which cannot be statically prerendered. SSR still sends full HTML to crawlers.
export const dynamic = 'force-dynamic';