import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import {
    Box, Container, Stack, Typography, Chip, Divider, Button
} from '@mui/material';
import { MdAccessTime, MdArrowBack } from 'react-icons/md';

import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import { isBadSlug } from 'src/utils/seo';
import { optimizeCloudinaryUrl } from 'src/utils/cloudinary-url';
import { sanitizeRichHtml } from 'src/utils/sanitize-html';
import CityLinks from 'src/components/_main/city-links';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export const revalidate = 300;

function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}

function estimateReadTime(content) {
    if (!content) return '3 min read';
    const words = content.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
}

// The page already has one H1. CMS bodies sometimes start with their own h1.
function demoteContentH1(html = '') {
    return String(html).replace(/<(\/?)h1\b/gi, '<$1h2');
}

async function fetchArticle(handle) {
    if (!baseUrl || isBadSlug(handle)) return null;

    try {
        const res = await fetch(`${baseUrl}/api/articles/${handle}`, { next: { revalidate: 300 } });
        if (!res.ok) return null;

        const json = await res.json();
        return json?.data || null;
    } catch (error) {
        return null;
    }
}

export default async function ArticleDetailPage({ params }) {
    const { handle } = await params;
    const article = await fetchArticle(handle);

    if (!article) {
        notFound();
    }

    return (
        <>
            <Container maxWidth="xl">
                <HeaderBreadcrumbs
                    heading={article.title}
                    headingComponent="p"
                    links={[
                        { name: 'Home', href: '/' },
                        { name: 'Blogs', href: '/blogs' },
                        { name: article.title }
                    ]}
                />
            </Container>

            <Container maxWidth="md" sx={{ pt: { xs: 3, md: 4 }, pb: { xs: 6, md: 8 } }}>
                <Stack spacing={3}>
                    {article.image?.url ? (
                        <Box
                            sx={{
                                width: '100%',
                                borderRadius: 3,
                                overflow: 'hidden',
                                border: '1px solid',
                                borderColor: 'divider',
                                position: 'relative'
                            }}
                        >
                            <Box
                                component="img"
                                src={optimizeCloudinaryUrl(article.image.url, 1200)}
                                alt={article.image.altText || article.title}
                                sx={{ width: '100%', maxHeight: 420, objectFit: 'cover', display: 'block' }}
                            />
                        </Box>
                    ) : null}

                    <Stack direction="row" flexWrap="wrap" alignItems="center" spacing={1.5}>
                        {article.blog?.title && (
                            <Chip
                                label={article.blog.title}
                                size="small"
                                color="primary"
                                sx={{ fontWeight: 700, color: 'common.white' }}
                            />
                        )}

                        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                            {formatDate(article.publishedAt || article.createdAt)}
                        </Typography>

                        <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'text.disabled' }} />

                        <Stack direction="row" alignItems="center" spacing={0.5}>
                            <MdAccessTime size={14} color="#9e9e9e" />
                            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                                {estimateReadTime(article.content)}
                            </Typography>
                        </Stack>
                    </Stack>

                    <Typography
                        component="h1"
                        variant="h3"
                        sx={{
                            fontWeight: 800,
                            color: 'text.primary',
                            fontSize: { xs: 24, sm: 30, md: 34 }
                        }}
                    >
                        {article.title}
                    </Typography>

                    {article.excerpt ? (
                        <Typography
                            sx={{
                                fontSize: 17,
                                color: 'text.secondary',
                                fontStyle: 'italic',
                                lineHeight: 1.6
                            }}
                        >
                            {article.excerpt}
                        </Typography>
                    ) : null}

                    <Divider />

                    <Box
                        sx={{
                            fontSize: 16,
                            lineHeight: 1.9,
                            color: 'text.primary',
                            '& p': {
                                marginBottom: 2
                            },
                            '& h1, & h2, & h3, & h4, & h5, & h6': {
                                color: 'text.primary',
                                marginTop: 3,
                                marginBottom: 1.5
                            },
                            '& h2': {
                                backgroundColor: '#b5451b',
                                color: '#fff !important',
                                padding: '10px 15px',
                                fontSize: '18px',
                                borderRadius: '4px 4px 0 0'
                            },
                            '& a': {
                                color: '#f5a623',
                                textDecoration: 'underline'
                            },
                            '& ul, & ol': {
                                paddingLeft: 3,
                                marginBottom: 2
                            },
                            '& blockquote': {
                                borderLeft: '4px solid #f5a623',
                                margin: 0,
                                marginBottom: 2,
                                paddingLeft: 2,
                                color: 'text.secondary',
                                fontStyle: 'italic'
                            },
                            '& table': {
                                width: '100%',
                                borderCollapse: 'collapse',
                                marginBottom: 2
                            },
                            '& th': {
                                backgroundColor: '#f5a623',
                                color: '#fff',
                                padding: '10px 14px',
                                textAlign: 'left',
                                fontSize: 14
                            },
                            '& td': {
                                padding: '8px 14px',
                                fontSize: 14,
                                borderBottom: '1px solid #e0e0e0'
                            }
                        }}
                        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(demoteContentH1(article.content)) }}
                    />

                    <CityLinks />

                    <Box sx={{ pt: 2 }}>
                        <Button
                            variant="outlined"
                            color="primary"
                            component={Link}
                            href="/blogs"
                            startIcon={<MdArrowBack />}
                        >
                            Back to All Blogs
                        </Button>
                    </Box>
                </Stack>
            </Container>
        </>
    );
}