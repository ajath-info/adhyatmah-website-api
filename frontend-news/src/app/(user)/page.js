import { Stack, Box } from '@mui/material';

// Components
import Hero from 'src/components/_main/home/hero';
import ServiceIcons from '@/components/_main/home/service-icons';
import CategoriesWithProducts from '@/components/_main/home/categories-with-products';
import Vendors from '@/components/_main/home/shops';
import PoojaServices from '@/components/_main/home/pooja-services';
import PujaCombos from '@/components/_main/home/puja-combos';
import Testimonials from 'src/components/_main/home/testimonials';
import HowItWorks from '@/components/_main/home/how-it-works';
import SpiritualEcommerce from '@/components/_main/home/spiritual-ecommerce';
import StoreShowcase from '@/components/_main/home/store-showcase';
import FestivalShowcase from '@/components/_main/home/festival-showcase';
import PersonalizedStrip from '@/components/_main/home/personalized-strip';
import LatestBlogs from '@/components/_main/home/latest-blogs';
import FaqSection from '@/components/_main/home/faq-section';
import SubscriptionModal from '@/components/_main/home/subscription/lazy';
import WhyUs from '@/components/_main/home/why-us';
import WhyChooseUs from '@/components/_main/home/why-choose-us';
import FestivalBanner from '@/components/_main/home/festival-banner';
import HomeSeoContent from '@/components/_main/home/seo-content';
import HomeFloatingActions from '@/components/_main/home/home-floating-actions';
import HeroHeadingBand from '@/components/_main/home/hero-heading-band';
import { ScrollReveal } from '@/components/_main/home/motion-primitives';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export const revalidate = 60;

const HOME_TITLE = 'Book Pandit Online for Puja & Rituals | Adhyatmah';
const HOME_DESCRIPTION =
  'Book verified pandits online for puja, havan, griha pravesh and satyanarayan katha at home across India. Trusted rituals with a confirmed pandit. Book today.';

export async function generateMetadata() {
  let title = HOME_TITLE;
  let description = HOME_DESCRIPTION;

  try {
    const res = await fetch(`${baseUrl}/api/settings/main`, { next: { revalidate: 60 } });
    if (res.ok) {
      const { data } = await res.json();
      const seo = data?.seo || {};
      if (seo.metaTitle) title = seo.metaTitle;
      if (seo.metaDescription) description = seo.metaDescription;
    }
  } catch {
    // Keep coded fallback when admin settings are unreachable.
  }

  return {
    title,
    description,
    alternates: {
      canonical: 'https://www.adhyatmah.com/',
    },
  };
}

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Adhyatmah',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '108, 1st floor, Tower A, Plot No. A-40, I-THUM TOWER, Sector 62',
    addressLocality: 'Noida',
    addressRegion: 'Uttar Pradesh',
    postalCode: '201309',
    addressCountry: 'IN',
  },
  telephone: '+91-8800828311',
  email: 'info@adhyatmah.com',
  openingHours: 'Mo-Su 06:00-22:00',
  url: 'https://www.adhyatmah.com',
  image: 'https://res.cloudinary.com/dmtkuwoaf/image/upload/v1775472088/rglg6v0z7ynblkxrdtel.png',
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: 'Pandit Booking',
  provider: {
    '@type': 'Organization',
    name: 'Adhyatmah',
  },
  areaServed: 'India',
  url: 'https://www.adhyatmah.com/book-pandit-online',
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Adhyatmah',
  url: 'https://www.adhyatmah.com/',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://www.adhyatmah.com/products?search={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
};

// FAQ schema — mirrors the questions visible in FaqSection.
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    ['How can I book a pandit online through Adhyatmah?', 'Choose your puja, select your date, time and city, and confirm the booking. You receive the pandit ji details before the ceremony, so online pandit booking takes only a few minutes.'],
    ['Are the pandits verified?', 'Yes. All listed pandits are verified and experienced in performing traditional Hindu rituals.'],
    ['Can I book an online puja?', 'Yes. Online puja services are available for devotees who are unable to attend the ceremony in person.'],
    ['Do you provide puja samagri?', 'Yes. You can purchase puja samagri, puja kits, Rudraksha, idols and other spiritual products through Adhyatmah.'],
    ['Can I choose a pandit based on language or location?', 'Yes. You can select a pandit based on language, experience and availability.'],
  ].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

const PageContainer = ({ children }) => (
  <Box
    sx={{
      maxWidth: '1440px',
      mx: 'auto',
      px: { xs: 2, sm: 3, md: 4, lg: 5 },
      width: '100%',
    }}
  >
    {children}
  </Box>
);

export default async function IndexPage() {
  const [response, categoriesList] = await Promise.all([
    fetch(`${baseUrl}/api/home/unified`, { next: { revalidate: 60 } }),
    fetch(`${baseUrl}/api/home/categories`, { next: { revalidate: 60 } }),
  ]);

  if (!response.ok) {
    throw new Error('Failed to fetch homepage data');
  }

  if (!categoriesList.ok) {
    throw new Error('Failed to fetch categories data');
  }

  const { data } = await response.json();
  const {
    banners,
    categories,
    vendors,
    reviews,
    stats,
    upcomingFestivals,
    todayPanchang,
    activeCoupons,
    quickMeta,
    storeHighlights,
  } = data;

  const categoriesListJson = await categoriesList.json();

  let poojaServices = [];
  try {
    const masterServicesRes = await fetch(
      `${baseUrl}/api/getHomepagePoojaServicesAll?page=1&limit=8`,
      { next: { revalidate: 60 } }
    );
    if (masterServicesRes.ok) {
      const masterServicesJson = await masterServicesRes.json();
      poojaServices = masterServicesJson?.data || [];
    }
  } catch {
    poojaServices = [];
  }

  let pujaCombos = [];
  try {
    const combosRes = await fetch(`${baseUrl}/api/puja-combos?featured=true&limit=5`, {
      next: { revalidate: 60 },
    });
    if (combosRes.ok) {
      const combosJson = await combosRes.json();
      pujaCombos = combosJson?.data || [];
    }
  } catch {
    pujaCombos = [];
  }

  return (
    <Stack gap={{ xs: 4.5, md: 6 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />

      {/* Full-width Dynamic Hero + Floating Quick Booking Bar */}
      <Hero
        banners={banners || {}}
        stats={stats || {}}
        quickMeta={quickMeta || {}}
        todayPanchang={todayPanchang || null}
      />

      {/* Theme-aware Editorial H1 Band */}
      <HeroHeadingBand />

      <PageContainer>
        <Stack gap={{ xs: 5, md: 7 }}>
          {/* Quick Services Grid */}
          <ScrollReveal>
            <ServiceIcons />
          </ScrollReveal>

          {/* Personalized Pick + Recently Viewed */}
          <ScrollReveal>
            <PersonalizedStrip vendors={vendors || []} services={poojaServices} />
          </ScrollReveal>

          {/* Live Database Stats Strip */}
          <ScrollReveal>
            <WhyChooseUs stats={stats || {}} />
          </ScrollReveal>

          {/* Live Upcoming Festivals Countdown + Daily Panchang + Active Coupons */}
          <ScrollReveal>
            <FestivalShowcase
              upcomingFestivals={upcomingFestivals || []}
              todayPanchang={todayPanchang || null}
              activeCoupons={activeCoupons || []}
            />
          </ScrollReveal>

          {/* Verified Pandits Showcase with Compare Drawer */}
          <ScrollReveal>
            <Vendors data={vendors || []} />
          </ScrollReveal>

          {/* Puja Services with Category Filter Tabs */}
          <ScrollReveal>
            <PoojaServices services={poojaServices} />
          </ScrollReveal>

          {/* Complete Puja Combos */}
          <ScrollReveal>
            <PujaCombos combos={pujaCombos} />
          </ScrollReveal>

          {/* 6-Step Animated Timeline */}
          <ScrollReveal>
            <HowItWorks />
          </ScrollReveal>

          {/* Promotional Popular Pujas Banner */}
          <ScrollReveal>
            <FestivalBanner
              image="/images/festival.webp"
              title="Popular Pujas!"
              subtitle="Limited Muhurat Slots Available"
              buttonText="Book Now"
              buttonLink="/popular-puja"
            />
          </ScrollReveal>

          {/* Spiritual Store Categories */}
          <ScrollReveal>
            <SpiritualEcommerce categories={categoriesListJson?.data || []} />
          </ScrollReveal>

          {/* Best Sellers / New Arrivals / Top Rated Showcase */}
          <ScrollReveal>
            <StoreShowcase storeHighlights={storeHighlights || {}} />
          </ScrollReveal>

          {/* Category-by-Category Product Carousels */}
          <ScrollReveal>
            <CategoriesWithProducts data={categories || []} isHome />
          </ScrollReveal>

          {/* Trust & Security Strip */}
          <ScrollReveal>
            <WhyUs />
          </ScrollReveal>
        </Stack>
      </PageContainer>

      {/* Devotee Testimonials & Live Rating Summary */}
      {Boolean(reviews?.length) && <Testimonials data={reviews} stats={stats || {}} />}

      <PageContainer>
        <ScrollReveal>
          <LatestBlogs />
        </ScrollReveal>
      </PageContainer>

      <HomeSeoContent />

      <PageContainer>
        <ScrollReveal>
          <FaqSection />
        </ScrollReveal>
      </PageContainer>

      <Box sx={{ height: { xs: 76, md: 48 } }} />

      <HomeFloatingActions />
      <SubscriptionModal />
    </Stack>
  );
}
