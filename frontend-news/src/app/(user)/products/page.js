// mui
import { Box, Container } from '@mui/material';

// components
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import ProductList from 'src/components/_main/products';
import FilterChips from 'src/components/_main/products/search-params-list';
import PageInfoSection from 'src/components/seo/page-info-section';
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
          <PageInfoSection
            heading="Order Authentic Puja Samagri Online"
            intro="Adhyatmah brings together complete puja kits, instant ritual boxes, rudraksha beads, murti accessories and brahmin varan kits with transparent INR pricing and delivery across India. Browse by ritual category or brand to prepare for daily worship, griha pravesh, satyanarayan katha, graha shanti and major Hindu festivals."
            faqs={[
              {
                q: 'What is the difference between a Puja Kit and an Instant Puja Kit?',
                a: 'Both kits contain curated ritual samagri priced in INR; instant kits are packaged for quick home setup on short notice, while standard puja kits cover full traditional ceremonies.'
              },
              {
                q: 'Do puja samagri kits include a pandit booking?',
                a: 'No. Product listings cover samagri only. If you want a verified pandit along with samagri, visit Puja Combos or book a pandit directly.'
              }
            ]}
          />
        </Container>
      </Box>
    </Box>
  );
}

// Render per-request (SSR): this page's filter/search components read useSearchParams,
// which cannot be statically prerendered. SSR still sends full HTML to crawlers.
export const dynamic = 'force-dynamic';