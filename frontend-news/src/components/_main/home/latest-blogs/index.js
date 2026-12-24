'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Box, Chip, Container, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { MdAccessTime } from 'react-icons/md';
import { IoArrowForward } from 'react-icons/io5';
import { optimizeCloudinaryUrl } from 'src/utils/cloudinary-url';
import * as api from 'src/services';
import { SectionHeader } from '../motion-primitives';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function estimateReadTime(content) {
  if (!content) return '3 min read';
  const words = content.trim().split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export default function LatestBlogs() {
  const { data, isPending } = useQuery({
    queryKey: ['latest-articles'],
    queryFn: () => api.getLatestArticles(5)
  });

  const articles = data?.data || [];
  const blogs = articles.map((article) => ({
    id: article._id,
    title: article.title,
    excerpt:
      article.excerpt ||
      article.summary ||
      String(article.content || '').replace(/<[^>]+>/g, '').slice(0, 140),
    date: formatDate(article.publishedAt || article.createdAt),
    readTime: estimateReadTime(article.content),
    category: article.blog?.title || 'Spiritual Guide',
    image: article.image?.url || '',
    href: `/blogs/${article.handle}`
  }));

  if (!isPending && blogs.length === 0) return null;

  const featured = blogs[0];
  const secondary = blogs.slice(1, 5);

  return (
    <Container maxWidth="xl" disableGutters>
      <Stack spacing={3}>
        <SectionHeader
          eyebrow="Journal & Wisdom"
          title="Latest From Our"
          accent="Spiritual Magazine"
          subtitle="Insights on Vedic rituals, festivals, astrology, and mindful living."
          ctaLabel="View All Articles"
          ctaHref="/blogs"
          align="left"
        />

        {isPending ? (
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Skeleton variant="rounded" height={380} sx={{ borderRadius: 4 }} />
            </Grid>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Stack spacing={2}>
                {[...Array(4)].map((_, idx) => (
                  <Skeleton key={idx} variant="rounded" height={84} sx={{ borderRadius: 3 }} />
                ))}
              </Stack>
            </Grid>
          </Grid>
        ) : (
          <Grid container spacing={2.5} alignItems="stretch">
            {/* Featured Editorial Card */}
            {featured && (
              <Grid size={{ xs: 12, lg: 6 }}>
                <Box
                  component={Link}
                  href={featured.href}
                  sx={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    minHeight: { xs: 300, md: 388 },
                    height: '100%',
                    borderRadius: 4,
                    overflow: 'hidden',
                    textDecoration: 'none',
                    bgcolor: '#1F140D',
                    boxShadow: '0 18px 46px rgba(0,0,0,0.18)',
                    '&:hover .feat-img': { transform: 'scale(1.05)' }
                  }}
                >
                  {featured.image && (
                    <Box
                      component="img"
                      className="feat-img"
                      src={optimizeCloudinaryUrl(featured.image, 900)}
                      alt={featured.title}
                      loading="lazy"
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.55s ease'
                      }}
                    />
                  )}
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(180deg, rgba(16,8,3,0.45) 0%, rgba(16,8,3,0.72) 55%, rgba(16,8,3,0.95) 100%)'
                    }}
                  />
                  <Stack spacing={1.25} sx={{ position: 'relative', zIndex: 1, p: { xs: 2.5, md: 3.5 } }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        label="Featured"
                        size="small"
                        sx={{ bgcolor: '#E87722', color: '#fff', fontWeight: 700, fontSize: 11, height: 22 }}
                      />
                      <Chip
                        label={featured.category}
                        size="small"
                        sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: '#fff', fontWeight: 600, fontSize: 11, height: 22, backdropFilter: 'blur(6px)' }}
                      />
                    </Stack>
                    <Typography
                      sx={{
                        fontSize: { xs: 20, md: 25 },
                        fontWeight: 800,
                        color: '#fff',
                        lineHeight: 1.25
                      }}
                    >
                      {featured.title}
                    </Typography>
                    {featured.excerpt && (
                      <Typography
                        sx={{
                          fontSize: 13.5,
                          color: 'rgba(255,245,232,0.82)',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {featured.excerpt}
                      </Typography>
                    )}
                    <Stack direction="row" alignItems="center" spacing={1.25} sx={{ pt: 0.5, color: '#FDE68A' }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{featured.date}</Typography>
                      <Typography sx={{ fontSize: 12 }}>•</Typography>
                      <Stack direction="row" alignItems="center" spacing={0.4}>
                        <MdAccessTime size={13} />
                        <Typography sx={{ fontSize: 12 }}>{featured.readTime}</Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </Box>
              </Grid>
            )}

            {/* Right Stack of 4 Horizontal Editorial Cards */}
            <Grid size={{ xs: 12, lg: 6 }}>
              <Stack spacing={1.75} sx={{ height: '100%', justifyContent: 'space-between' }}>
                {secondary.map((blog) => (
                  <Box
                    key={blog.id}
                    component={Link}
                    href={blog.href}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 1.5,
                      borderRadius: 3,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      textDecoration: 'none',
                      transition: 'all 0.25s ease',
                      '&:hover': {
                        transform: 'translateX(4px)',
                        borderColor: '#E87722',
                        boxShadow: '0 10px 24px rgba(232,119,34,0.12)'
                      }
                    }}
                  >
                    <Box
                      component="img"
                      src={blog.image ? optimizeCloudinaryUrl(blog.image, 360) : '/images/hero-banner2.webp'}
                      alt={blog.title}
                      loading="lazy"
                      sx={{
                        width: { xs: 92, sm: 112 },
                        height: { xs: 70, sm: 76 },
                        borderRadius: 2,
                        objectFit: 'cover',
                        flexShrink: 0
                      }}
                    />
                    <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#E87722', textTransform: 'uppercase', letterSpacing: 0.6 }}>
                        {blog.category}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: 'text.primary',
                          lineHeight: 1.35,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {blog.title}
                      </Typography>
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>{blog.date}</Typography>
                        <Typography sx={{ fontSize: 11.5, color: 'text.disabled' }}>•</Typography>
                        <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>{blog.readTime}</Typography>
                      </Stack>
                    </Stack>
                    <IoArrowForward size={16} color="#E87722" style={{ flexShrink: 0 }} />
                  </Box>
                ))}
              </Stack>
            </Grid>
          </Grid>
        )}
      </Stack>
    </Container>
  );
}
