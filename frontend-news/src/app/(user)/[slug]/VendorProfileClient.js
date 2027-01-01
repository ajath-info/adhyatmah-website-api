'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

// mui
import {
  Typography,
  Container,
  Stack,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Avatar,
  Alert,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';

// icons
import { MdPhone, MdEmail, MdLocationOn, MdWork, MdExpandMore, MdVerified, MdCheckCircle, MdZoomIn, MdClose } from 'react-icons/md';

// components
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import PoojaCard from 'src/components/cards/service/PoojaCard';
import VendorReviewsSection from '@/components/_main/vendor/reviews';
import VendorRatingSummaryCard from '@/components/cards/vendor/rating-summary-card';

// api
import * as api from 'src/services';
import { useQuery } from '@tanstack/react-query';

// ─── Per-vendor SEO content ────────────────────────────────────────────────────
import { VENDOR_SEO_CONTENT } from './vendorSeoContent';
import { buildFactualPanditProfile } from 'src/utils/pandit-bio';


const UPDATED_SERVICE_IMAGE_URLS = [
  '/images/poojaas/rudrabhishek-puja.jpeg',
  '/images/poojaas/satyanarayan-puja.jpeg',
  '/images/poojaas/mool-puja.png',
  '/images/poojaas/bhoomi-neev-puja.png',
  '/images/poojaas/griha-pravesh.png',
  '/images/poojaas/griha-vastu-shanti-puja.png',
  '/images/poojaas/namkaran-puja.png',
  '/images/poojaas/annaprashan-sanskar-puja.png',
  '/images/poojaas/navratri-puja.png',
  '/images/poojaas/dhanteras-puja.png',
  '/images/poojaas/diwali-puja.png',
  '/images/poojaas/engagement-puja.png',
  '/images/poojaas/tilak-puja.png',
  '/images/poojaas/vivah-puja.png',
  '/images/poojaas/sunderkand-path-mool-path.png',
  '/images/poojaas/saraswati-puja.png',
  '/images/poojaas/vishwakarma-puja.png',
  '/images/poojaas/krishna-janmashtami-puja.png',
  '/images/poojaas/hanuman-janmotsav.png',
  '/images/poojaas/ram-navami-puja.png',
  '/images/poojaas/akshaya-tritiya-puja.png',
  '/images/poojaas/holika-puja.png',
  '/images/poojaas/govardhan-puja.png',
  '/images/poojaas/mahalakshmi-puja.png',
  '/images/poojaas/haritalika-teej-vrat-puja.png',
  '/images/poojaas/navagraha-shanti-puja.png',
  '/images/poojaas/budh-graha-shanti-puja.png',
  '/images/poojaas/shukra-graha-shanti-puja.png',
  '/images/poojaas/chandra-graha-shanti-puja.png',
  '/images/poojaas/brihaspati-graha-shanti-puja.png',
  '/images/poojaas/surya-graha-shanti-puja.png',
  '/images/poojaas/mangal-graha-shanti-puja.png',
  '/images/poojaas/rahu-graha-shanti-puja.png',
  '/images/poojaas/ketu-graha-shanti-puja.png',
  '/images/poojaas/shani-graha-shanti-puja.png',
  '/images/poojaas/pitru-dosh-nivaran-puja.png',
  '/images/poojaas/pitrudosh-nivaran-puja.png',
  '/images/poojaas/santan-gopal-mantra-jaap.png',
  '/images/poojaas/santan-gopal-mantra-chant.png',
  '/images/poojaas/kalsarpa-dosha-nivaran-puja.png',
  '/images/poojaas/ganesh-puja.png',
  '/images/poojaas/janeu-yajnopaveet.png',
  '/images/poojaas/business-opening-puja.png',
  '/images/poojaas/manglik-dosha-nivaran-puja.png',
  '/images/poojaas/shanti-puja.png',
  '/images/poojaas/marriage-anniversary-puja.png',
  '/images/poojaas/varshik-shradh-puja.png',
  '/images/poojaas/godh-bharai.png',
  '/images/poojaas/kuber-upasana-puja.png',
  '/images/poojaas/birthday-puja.png',
  '/images/poojaas/shuddhikaran-puja.png',
  '/images/poojaas/pind-daan.png',
  '/images/poojaas/pitru-paksha-shraddha-puja.png',
  '/images/poojaas/tripindi-shradhya-puja.png',
  '/images/poojaas/tripindi-shraddha-puja.png',
  '/images/poojaas/bharani-shraddha-puja.png',
  '/images/poojaas/bharani-shradhya-puja.png',
  '/images/poojaas/rin-mukti-puja.png'
];

const normalizeServiceName = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const LOCAL_SERVICE_IMAGE_BY_NAME = UPDATED_SERVICE_IMAGE_URLS.reduce((acc, imageUrl) => {
  const fileName = imageUrl.split('/').pop() || '';
  const withoutExt = fileName.replace(/\.[^/.]+$/, '');
  const withoutNumbering = withoutExt.replace(/^\d+\)\s*/, '');
  acc[normalizeServiceName(withoutNumbering)] = imageUrl;
  return acc;
}, {});

const createVendorSlug = (vendor) => {
  if (vendor?.slug) return vendor.slug;
  const fullName = [vendor?.firstName || '', vendor?.lastName || ''].join(' ');
  let slug = fullName
    .toLowerCase()
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/\./g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  // if (!slug) slug = `pandit-${vendor?._id}`;
  if (!slug) slug = `pandit-${vendor?.id || vendor?._id}`;
  return slug;
};

// ─── Default fallback content ──────────────────────────────────────────────────
const DEFAULT_FAQ_DATA = [
  {
    question: 'How can I book a pandit for puja?',
    answer:
      'You can select the required puja service from the list above and proceed with the booking process through the platform.'
  },
  {
    question: 'What types of puja services are available?',
    answer:
      'Services include grah shanti puja, vastu puja, satyanarayan katha, griha pravesh, havan, and other Hindu rituals.'
  },
  {
    question: 'Can I choose puja based on my requirement?',
    answer: 'Yes, you can select the puja service depending on your occasion and requirement.'
  }
];

// ─── Image Zoom Modal ──────────────────────────────────────────────────────────
function ImageZoomModal({ open, onClose, src, name }) {
  React.useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <Box
      onClick={onClose}
      sx={{
        position: 'fixed',
        inset: 0,
        bgcolor: 'rgba(0,0,0,0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1400,
        cursor: 'zoom-out',
        backdropFilter: 'blur(4px)'
      }}
    >
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{ position: 'relative', textAlign: 'center' }}
      >
        {/* Close Button */}
        <Box
          component="button"
          onClick={onClose}
          aria-label="Close image"
          sx={{
            position: 'absolute',
            top: -16,
            right: -16,
            bgcolor: 'background.paper',
            border: 'none',
            borderRadius: '50%',
            width: 36,
            height: 36,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
            boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            '&:hover': { bgcolor: 'grey.100' }
          }}
        >
          <MdClose size={20} />
        </Box>

        {/* Zoomed Avatar */}
        <Avatar
          src={src}
          alt={name}
          sx={{
            width: { xs: 260, sm: 320 },
            height: { xs: 260, sm: 320 },
            border: (theme) => `4px solid ${theme.palette.primary.main}`,
            boxShadow: (theme) => `0 0 0 8px ${theme.palette.primary.main}28`
          }}
        />

        {/* Name below zoomed image */}
        <Typography
          sx={{
            color: '#ffffff',
            mt: 2,
            fontSize: { xs: 16, sm: 18 },
            fontWeight: 600,
            letterSpacing: 0.3
          }}
        >
          {name}
        </Typography>

        <Typography
          sx={{
            color: 'rgba(255,255,255,0.55)',
            fontSize: 12,
            mt: 0.5
          }}
        >
          Press Esc or click outside to close
        </Typography>
      </Box>
    </Box>
  );
}

// ─── Helper: Rich text renderer ───────────────────────────────────────────────
function RichText({ content, variant = 'body2', color = 'text.secondary', sx = {} }) {
  if (!content) return null;

  if (typeof content === 'string') {
    return (
      <Typography variant={variant} color={color} sx={sx}>
        {content}
      </Typography>
    );
  }

  return (
    <Typography variant={variant} color={color} sx={{ ...sx, whiteSpace: 'pre-line' }}>
      {content.map((part, i) => {
        if (typeof part === 'string') return <React.Fragment key={i}>{part}</React.Fragment>;
        if (part?.link) {
          return (
            <a
              key={i}
              href={part.link.href}
              style={{ color: 'inherit', fontWeight: 600, textDecoration: 'underline' }}
            >
              {part.link.text}
            </a>
          );
        }
        return null;
      })}
    </Typography>
  );
}

// ─── SEO Content Card Component ────────────────────────────────────────────────
function SeoContentCard({ vendor, slug, services = [] }) {
  const custom = vendor?.seoContent || VENDOR_SEO_CONTENT[slug] || null;
  const factual = buildFactualPanditProfile(vendor, services);

  const experienceLabel = custom?.details?.experience || factual.experienceLabel;
  const specializationLabel = custom?.details?.specialization || factual.specializationLabel;
  const servicesLabel = custom?.details?.services || factual.servicesCountLabel;
  const availabilityLabel = custom?.details?.availability || (factual.locationLabel ? `Available in ${factual.locationLabel}` : '');

  const seoDetails = [
    experienceLabel ? { label: 'Experience', value: experienceLabel } : null,
    specializationLabel ? { label: 'Specialization', value: specializationLabel } : null,
    servicesLabel ? { label: 'Services', value: servicesLabel } : null,
    availabilityLabel ? { label: 'Availability', value: availabilityLabel } : null
  ].filter(Boolean);

  const aboutHeading = custom?.about?.heading || 'About Pandit Ji';
  const aboutContent = custom?.about?.content || null;
  const faqData = custom?.faqs || DEFAULT_FAQ_DATA;

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>

        {/* ── About Pandit Ji ── */}
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
          {aboutHeading}
        </Typography>

        {aboutContent ? (
          <RichText content={aboutContent} variant="body2" color="text.secondary" />
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {factual.bio}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              You can review listed pujas above and{' '}
              <a
                href="https://www.adhyatmah.com/"
                style={{ color: 'inherit', fontWeight: 600, textDecoration: 'underline' }}
              >
                book pandit for puja online
              </a>{' '}
              through Adhyatmah.
            </Typography>
          </>
        )}

        {seoDetails.length > 0 && (
          <>
            <Divider sx={{ my: 3 }} />

            {/* ── Additional Details ── */}
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
              Additional Details
            </Typography>
            <Stack spacing={1.5} sx={{ mb: 2 }}>
              {seoDetails.map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1,
                    p: 1.5,
                    borderRadius: 1,
                    bgcolor: 'action.hover'
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 110, flexShrink: 0 }}>
                    {item.label}:
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.value}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </>
        )}

        <Divider sx={{ my: 3 }} />

        {/* ── FAQ Section ── */}
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
          Frequently Asked Questions
        </Typography>
        <Stack spacing={1}>
          {faqData.map((faq, index) => (
            <Accordion
              key={index}
              disableGutters
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '8px !important',
                '&:before': { display: 'none' },
                '&.Mui-expanded': { borderColor: 'primary.main' }
              }}
            >
              <AccordionSummary
                expandIcon={<MdExpandMore size={20} />}
                sx={{ px: 2, py: 0.5, minHeight: 48 }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {faq.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 2, pt: 0, pb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>

      </CardContent>
    </Card>
  );
}

const decodeSlugParam = (value) => {
  if (typeof value !== 'string') return value;
  try {
    return decodeURIComponent(value).trim();
  } catch (error) {
    return value.trim();
  }
};

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function VendorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = decodeSlugParam(params.slug);

  // ── Image zoom state ──
  const [zoomOpen, setZoomOpen] = useState(false);

  // If the user arrived here via a "Write Review" link (e.g. from a
  // completed booking in their dashboard), open the existing Add Review
  // popup automatically - no page scrolling. Reads the query string on the
  // client only, so this doesn't need a Suspense boundary and can't affect
  // server rendering of the page.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const openReview = new URLSearchParams(window.location.search).get('openReview');
    if (openReview !== '1') return;
    const timer = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('adhyatmah:open-vendor-review'));
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const {
    data: vendorData,
    isPending: vendorLoading,
    error: vendorError
  } = useQuery({
    queryKey: ['vendor-profile', slug],
    queryFn: async () => {
      const response = await api.getAllPandit();
      const vendors = response?.payload?.vendors || [];
      let matchedVendor = vendors.find((vendor) => createVendorSlug(vendor) === slug);

      // Names in Devanagari (or any non-Latin script) get stripped down to an
      // empty string by createVendorSlug, so those vendors end up on a
      // "pandit-<id>" slug (see createVendorSlug's fallback above). If that's
      // the slug we're looking for but the vendor wasn't in the list above
      // (e.g. it didn't come back for whatever reason), fetch that vendor
      // directly by id instead of showing "Vendor not found" — this is what
      // "Write Review" links from a booking rely on. Only kicks in for this
      // id-based slug shape, so normal name-based slug navigation is unaffected.
      if (!matchedVendor) {
        const idMatch = /^pandit-([a-f0-9]{24})$/i.exec(slug || '');
        if (idMatch) {
          try {
            const profileResponse = await api.getPanditProfile(idMatch[1]);
            const profileVendor = profileResponse?.payload?.vendor;
            if (profileVendor) {
              matchedVendor = {
                ...profileVendor,
                id: String(profileVendor.id),
                address: profileVendor.address?.street ?? null,
                city: profileVendor.address?.city ?? null,
                state: profileVendor.address?.state ?? null,
                zip: profileVendor.address?.zip ?? null,
                country: profileVendor.address?.country ?? null
              };
            }
          } catch (error) {
            // Fall through — matchedVendor stays undefined and the existing
            // "Vendor not found" state renders, same as before.
          }
        }
      }

      return { payload: { vendor: matchedVendor } };
    },
    enabled: !!slug
  });

  const vendorId = vendorData?.payload?.vendor?.id;

  const {
    data: servicesData,
    isPending: servicesLoading,
    error: servicesError
  } = useQuery({
    queryKey: ['vendor-services', vendorId],
    queryFn: () => api.getPanditServices(vendorId),
    enabled: !!vendorId
  });

  const vendor = vendorData?.payload?.vendor;
  const services = servicesData?.payload?.services || [];

  // Puja options (variants) set by admin, keyed by puja name. Only used to show
  // the options popup on service cards of pujas that have them.
  const { data: pujaCatalogData } = useQuery({
    queryKey: ['puja-variants-all'],
    queryFn: () => api.getHomepagePoojaServicesAll('page=1&limit=100')
  });
  const variantsByName = {};
  (pujaCatalogData?.data || []).forEach((item) => {
    if (item?.name && Array.isArray(item.variants) && item.variants.length) {
      variantsByName[item.name] = item.variants;
    }
  });

  // Admin-filled SEO content (saved on the vendor's profile in the admin
  // dashboard) takes priority; falls back to the hardcoded per-slug content
  // below so pandits that haven't been configured in the dashboard yet keep
  // showing exactly what they showed before.
  const customSeo = vendor?.seoContent || VENDOR_SEO_CONTENT[slug] || null;

  const getLocalServiceImageByName = (poojaType = '') => {
    const normalized = normalizeServiceName(poojaType);
    if (LOCAL_SERVICE_IMAGE_BY_NAME[normalized]) return LOCAL_SERVICE_IMAGE_BY_NAME[normalized];
    const found = Object.entries(LOCAL_SERVICE_IMAGE_BY_NAME).find(
      ([key]) => normalized.includes(key) || key.includes(normalized)
    );
    return found ? found[1] : '';
  };

  // ── Loading State ──
  if (vendorLoading) {
    return (
      <Container maxWidth="xl">
        <Stack gap={3}>
          <HeaderBreadcrumbs
            heading="Loading..."
            links={[{ name: 'Home', href: '/' }, { name: 'Pandits', href: '/book-pandit-online' }]}
          />
          <Typography>Loading vendor details...</Typography>
        </Stack>
      </Container>
    );
  }

  // ── Error State ──
  if (vendorError || !vendor) {
    return (
      <Container maxWidth="xl">
        <Stack gap={3}>
          <HeaderBreadcrumbs
            heading="Vendor Not Found"
            links={[{ name: 'Home', href: '/' }, { name: 'Pandits', href: '/book-pandit-online' }]}
          />
          <Typography variant="h3" color="error.main" textAlign="center">
            Vendor not found
          </Typography>
        </Stack>
      </Container>
    );
  }

  const pageHeading = customSeo?.h1 || `${vendor.firstName} ${vendor.lastName}, Pandit in Delhi NCR`;
  const vendorImageSrc = vendor.image?.url || '/images/default-avatar.png';
  const vendorFullName = `${vendor.firstName} ${vendor.lastName}`;

  return (
    <Container maxWidth="xl">

      {/* ── Image Zoom Modal ── */}
      <ImageZoomModal
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        src={vendorImageSrc}
        name={vendorFullName}
      />

      <Stack gap={3}>
        <HeaderBreadcrumbs
          heading={pageHeading}
          headingComponent="h1"
          links={[
            { name: 'Home', href: '/' },
            { name: 'Pandits', href: '/book-pandit-online' },
            { name: vendorFullName }
          ]}
        />

        <Grid container spacing={3}>
          {/* ── LEFT COLUMN ── */}
          <Grid size={{ lg: 4, md: 12 }}>
            <Stack spacing={3}>

              {/* Profile Card */}
              <Card>
                <CardContent sx={{ textAlign: 'center', p: 3 }}>

                  {/* Clickable Avatar with zoom icon overlay */}
                  <Box
                    onClick={() => setZoomOpen(true)}
                    sx={{
                      mb: 2,
                      position: 'relative',
                      display: 'inline-block',
                      cursor: 'zoom-in',
                      '&:hover .zoom-overlay': { opacity: 1 },
                      '&:hover img, &:hover .MuiAvatar-root': { transform: 'scale(1.04)' }
                    }}
                  >
                    <Avatar
                      src={vendorImageSrc}
                      alt={vendorFullName}
                      sx={{
                        width: 120,
                        height: 120,
                        border: (theme) => `3px solid ${theme.palette.primary.main}`,
                        transition: 'transform 0.2s ease'
                      }}
                    />
                    {/* Zoom icon overlay on hover */}
                    <Box
                      className="zoom-overlay"
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '50%',
                        bgcolor: 'rgba(0,0,0,0.38)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0,
                        transition: 'opacity 0.2s ease'
                      }}
                    >
                      <MdZoomIn size={32} color="#ffffff" />
                    </Box>
                  </Box>

                  <Typography variant="h4" gutterBottom>
                    {vendorFullName}
                  </Typography>

                  <Typography variant="body1" sx={{ mb: 2 }}>
                    <strong>Experience:</strong>{' '}
                    <Typography component="span" color="text.secondary">
                      {vendor?.experience ? `${vendor.experience} years` : '-'}
                    </Typography>
                  </Typography>

                  {vendor.language && vendor.language.length > 0 && (
                    <Box sx={{ mt: 1, textAlign: 'center' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        Languages
                      </Typography>
                      <Stack direction="row" sx={{ mt: 1, justifyContent: 'center', flexWrap: 'wrap', rowGap: 1.2, columnGap: 1.2 }}>
                        {vendor.language.map((lang, index) => (
                          <Chip key={index} label={lang} size="small" variant="outlined" sx={{ textTransform: 'capitalize', fontWeight: 500 }} />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {/* Rating Summary + Write Review (so users don't need to
                      scroll past the full services list to find reviews) */}
                  <Box sx={{ mt: 2, mb: 1 }}>
                    <VendorRatingSummaryCard vendorId={vendorId} />
                  </Box>

                  {/* Trust Badges */}
                  <Stack direction="row" sx={{ mt: 2, justifyContent: 'center', flexWrap: 'wrap', gap: 1 }}>
                    <Chip
                      icon={<MdVerified size={16} />}
                      label="Verified Pandit"
                      color="success"
                      variant="outlined"
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                    <Chip
                      icon={<MdCheckCircle size={16} />}
                      label="Trusted Services"
                      color="primary"
                      variant="outlined"
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </Stack>

                </CardContent>
              </Card>

              {/* Pandit Ji Details Card */}
              <Card>
                <CardContent>
                  <Typography variant="h4" gutterBottom>
                    Pandit Ji Details
                  </Typography>

                  {/* {vendor.gotra && (
                    <Box
                      sx={{
                        background: '#EEEDFE',
                        border: '1.5px solid #AFA9EC',
                        borderRadius: 3,
                        px: 2,
                        py: 1.5,
                        mb: 2,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ color: '#534AB7', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}
                      >
                        Gotra
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#26215C', fontWeight: 500 }}>
                        {vendor.gotra}
                      </Typography>
                    </Box>
                  )} */}

                  {vendor.gotra && (
                    <Box
                      sx={{
                        bgcolor: 'action.hover',
                        borderRadius: 2,
                        px: 1.5,
                        py: 1,
                        mb: 2,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        Gotra
                      </Typography>
                      <Typography variant="body2" fontWeight={500}>
                        {vendor.gotra}
                      </Typography>
                    </Box>
                  )}

                  <Grid container spacing={1.5}>
                    {vendor.veda && (
                      <Grid size={{ xs: 6 }}>
                        <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 1.5, py: 1 }}>
                          <Typography variant="caption" color="text.secondary">Veda</Typography>
                          <Typography variant="body2" fontWeight={500}>{vendor.veda}</Typography>
                        </Box>
                      </Grid>
                    )}
                    {vendor.shakha && (
                      <Grid size={{ xs: 6 }}>
                        <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 1.5, py: 1 }}>
                          <Typography variant="caption" color="text.secondary">Shakha</Typography>
                          <Typography variant="body2" fontWeight={500}>{vendor.shakha}</Typography>
                        </Box>
                      </Grid>
                    )}
                    {vendor.pankti && (
                      <Grid size={{ xs: 6 }}>
                        <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 1.5, py: 1 }}>
                          <Typography variant="caption" color="text.secondary">Pankti</Typography>
                          <Typography variant="body2" fontWeight={500}>{vendor.pankti}</Typography>
                        </Box>
                      </Grid>
                    )}
                    {vendor.sutra && (
                      <Grid size={{ xs: 6 }}>
                        <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, px: 1.5, py: 1 }}>
                          <Typography variant="caption" color="text.secondary">Sutra</Typography>
                          <Typography variant="body2" fontWeight={500}>{vendor.sutra}</Typography>
                        </Box>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </Card>

              {/* SEO Content Card */}
              <SeoContentCard vendor={vendor} slug={slug} services={services} />

            </Stack>
          </Grid>

          {/* ── RIGHT COLUMN ── */}
          <Grid size={{ lg: 8, md: 12 }}>
            <Stack spacing={3}>

              {/* About Section */}
              <Card>
                <CardContent>
                  <Typography variant="h4" gutterBottom>
                    {customSeo?.intro?.heading || 'About Pandit Ji'}
                  </Typography>
                  {customSeo?.intro?.content ? (
                    <RichText content={customSeo.intro.content} variant="body1" color="text.secondary" />
                  ) : (
                    <Typography variant="body1" color="text.secondary">
                      {buildFactualPanditProfile(vendor, services).bio}
                    </Typography>
                  )}
                </CardContent>
              </Card>

              {/* Reviews preview - shown before Services so users see social
                  proof and can jump to / write a review without scrolling
                  past every service card first */}
              <Card>
                <CardContent>
                  <VendorRatingSummaryCard vendorId={vendorId} showRecentReviews />
                </CardContent>
              </Card>

              {/* Services Section */}
              <Card>
                <CardContent>
                  <Typography variant="h4" gutterBottom>
                    Services Offered
                  </Typography>

                  {servicesLoading ? (
                    <Typography>Loading services...</Typography>
                  ) : servicesError ? (
                    <Alert severity="error">Failed to load services</Alert>
                  ) : services.length > 0 ? (
                    <Grid container spacing={2}>
                      {services.map((service) => {
                        const localImage = getLocalServiceImageByName(service.poojaType);
                        const resolvedImage =
                          service.image?.url ||
                          service.images?.[0]?.url ||
                          service.imageUrl ||
                          service.thumbnail ||
                          localImage ||
                          '';

                        const currentServiceId = service._id || service.id;
                        const currentVendorId = vendor?.id || vendorData?.payload?.vendor?.id || vendorId;

                        return (
                          <Grid key={currentServiceId} size={{ xs: 12, sm: 6, md: 4 }}>
                            <PoojaCard
                              isLoading={false}
                              singleAction
                              allowedMode={vendor?.pujaServiceMode}
                              actionLabel="View Details & Book"
                              actionUrl={`/${slug}/services/${currentServiceId}`}
                              getActionUrl={(mode) =>
                                mode === 'online'
                                  ? `/vendors/${currentVendorId}/services/${currentServiceId}?mode=online`
                                  : `/${slug}/services/${currentServiceId}`
                              }
                              variants={variantsByName[service.poojaType] || null}
                              onVariantSelect={(variant, mode = 'offline') => {
                                if (mode === 'online') {
                                  router.push(
                                    `/vendors/${currentVendorId}/services/${currentServiceId}?mode=online&variant=${encodeURIComponent(variant.key)}`
                                  );
                                } else {
                                  router.push(
                                    `/${slug}/services/${currentServiceId}?variant=${encodeURIComponent(variant.key)}`
                                  );
                                }
                              }}
                              service={{
                                id: currentServiceId,
                                name: service.poojaType,
                                price: service.price,
                                onlinePrice: service.onlinePrice,
                                onlineOriginalPrice: service.onlineOriginalPrice,
                                originalPrice: service.originalPrice || Math.round((service.price || 0) * 1.13),
                                duration: service.duration,
                                views: service.views || 2800,
                                image: { url: resolvedImage },
                                imageUrl: resolvedImage,
                                thumbnail: resolvedImage
                              }}
                            />
                          </Grid>
                        );
                      })}
                    </Grid>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No services available at the moment
                    </Typography>
                  )}
                </CardContent>
              </Card>

              {/* Reviews list + rating breakdown no longer render inline
                  here - "See All Reviews" (above) opens them in a popup
                  instead, so this section is mounted only for its dialogs
                  and stays invisible on the page itself. */}
              <VendorReviewsSection vendorId={vendorId} />

            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Container>
  );
}