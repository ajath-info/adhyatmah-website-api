'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from '@bprogress/next';
import { Typography, Card, Box, Skeleton, Stack, Button, Chip } from '@mui/material';
import Image from '@/components/blur-image';
import { FiEye } from 'react-icons/fi';
import { MdAccessTime, MdVideocam } from 'react-icons/md';
import { getPricingInfo } from '@/utils/pricing-utils';
import PujaVariantsDialog from '@/components/dialog/puja-variants-dialog';
import PujaModeDialog from '@/components/dialog/puja-mode-dialog';

export default function PoojaCard({
    service,
    isLoading,
    singleAction = false,
    actionLabel = 'View Details & Book',
    actionUrl = '',
    getActionUrl = null,
    compact = false,
    variants = null,
    onVariantSelect = null,
    mode: modeProp = null,
    // Pandit's registered preference ('online' | 'offline' | 'both'). Only used on
    // pandit profile pages. online/offline => skip the mode popup and go straight there.
    allowedMode = null
}) {
    const mode = modeProp || (allowedMode === 'online' || allowedMode === 'offline' ? allowedMode : null);
    const router = useRouter();
    const serviceName = service?.name || '';
    const [modeDialogOpen, setModeDialogOpen] = useState(false);
    const [selectedMode, setSelectedMode] = useState(mode);

    const effectiveMode = mode || selectedMode || 'offline';
    const basePath = effectiveMode === 'online' ? '/online-puja-services' : '/offline-puja-services';
    const serviceListingUrl = `${basePath}/${service?.id}?name=${encodeURIComponent(serviceName)}`;

    const resolveActionUrl = (m) => {
        if (typeof getActionUrl === 'function') {
            return getActionUrl(m);
        }
        if (actionUrl) {
            return m ? `${actionUrl}${actionUrl.includes('?') ? '&' : '?'}mode=${m}` : actionUrl;
        }
        const destPath = m === 'online' ? '/online-puja-services' : '/offline-puja-services';
        return `${destPath}/${service?.id}?name=${encodeURIComponent(serviceName)}`;
    };

    const targetUrl = resolveActionUrl(effectiveMode);

    // Pujas that have admin-defined options (e.g. Navratri) open a popup first.
    // 1) Puja listing cards: options come with the service (service.variants).
    // 2) Pandit profile cards (singleAction): the parent passes `variants` +
    //    `onVariantSelect` only for pujas that have options.
    // Every other card keeps the original navigation.
    const [variantsOpen, setVariantsOpen] = useState(false);
    const profileVariants =
        singleAction && typeof onVariantSelect === 'function' && Array.isArray(variants) ? variants : [];
    const listingVariants =
        !actionUrl && !singleAction && Array.isArray(service?.variants) ? service.variants : [];
    const hasVariants = profileVariants.length > 0 || listingVariants.length > 0;

    const handleOpen = () => {
        // If mode is not specified (e.g. clicked from home page or generic browse),
        // ask customer whether they want Home or Online Puja via Zoom popup.
        if (!mode) {
            setModeDialogOpen(true);
            return;
        }

        if (hasVariants) {
            setVariantsOpen(true);
        } else {
            router.push(targetUrl);
        }
    };

    const handleModeSelect = (chosenMode) => {
        setSelectedMode(chosenMode);
        if (hasVariants) {
            setVariantsOpen(true);
        } else {
            router.push(resolveActionUrl(chosenMode));
        }
    };
    const imageUrl = service?.image?.url || service?.imageUrl || service?.thumbnail || '';

    const views = service?.views >= 1000
        ? (service.views / 1000).toFixed(1) + 'K'
        : service?.views || '2.8K';

    const isOnlineCard = effectiveMode === 'online';
    const effectivePrice = isOnlineCard && service?.onlinePrice != null && service?.onlinePrice !== ''
        ? Number(service.onlinePrice)
        : (service?.price || 5100);

    const effectiveOriginalPrice = isOnlineCard && service?.onlineOriginalPrice != null && service?.onlineOriginalPrice !== ''
        ? Number(service.onlineOriginalPrice)
        : (service?.originalPrice || Math.round(effectivePrice * 1.13));

    const price = effectivePrice;
    const originalPrice = effectiveOriginalPrice;

    // Use pricing utility for consistent discount calculation
    const pricingInfo = getPricingInfo({
        salePrice: price,
        price: originalPrice,
        regularPrice: originalPrice
    });
    const { salePrice, regularPrice, discountPercent, shouldShow } = pricingInfo;

    // ── Compact sizing (used when 5 cards need to fit per row) ──
    const imageHeight = compact ? 168 : 230;
    const titleFontSize = compact ? 16 : 20;
    const badgeFontSize = compact ? 11 : 12;
    const priceFontSize = compact ? 14 : 16;
    const originalPriceFontSize = compact ? 12 : 13;
    const durationFontSize = compact ? 11 : 12;
    const buttonFontSize = compact ? 12.5 : 14;
    const buttonPaddingY = compact ? 0.9 : 1.2;
    const bodyPaddingX = compact ? '10px' : '12px';
    const buttonsPaddingX = compact ? '12px' : '16px';
    const buttonsPaddingBottom = compact ? '12px' : '16px';
    const buttonsSpacing = compact ? 0.8 : 1.2;

    return (
        <Card sx={{
            width: '100%',
            borderRadius: '22px',
            overflow: 'hidden',
            background: 'rgb(255, 247, 237)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.13)',
            border: 'none',
            transition: 'all .25s ease',
            '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: '0 16px 40px rgba(0,0,0,0.18)'
            }
        }}>

            {/* ── IMAGE ── */}
            <Box sx={{ position: 'relative', width: '100%', height: imageHeight, overflow: 'hidden' }}>
                {effectiveMode === 'online' && !isLoading && (
                    <Box sx={{ position: 'absolute', top: 10, left: 10, zIndex: 2 }}>
                        <Chip
                            icon={<MdVideocam size={14} color="#fff" />}
                            label="Online Puja"
                            size="small"
                            sx={{
                                bgcolor: '#B8400E',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: '11px',
                                boxShadow: '0 2px 8px rgba(184,64,14,0.4)',
                                '& .MuiChip-icon': { color: '#fff' }
                            }}
                        />
                    </Box>
                )}
                {isLoading
                    ? <Skeleton variant="rectangular" width="100%" height={imageHeight} />
                    : (
                        <Box sx={{
                            position: 'relative',
                            width: '100%', height: '100%',
                            background: '#f0e0d0',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {imageUrl
                                ? <Image
                                    alt={service?.name}
                                    src={imageUrl}
                                    fill
                                    quality={70}
                                    sizes={compact ? '(max-width: 600px) 100vw, (max-width: 900px) 50vw, (max-width: 1200px) 33vw, 260px' : '(max-width: 600px) 100vw, (max-width: 900px) 50vw, (max-width: 1200px) 33vw, 300px'}
                                    style={{ objectFit: 'cover', display: 'block' }}
                                />
                                : <Typography sx={{ fontSize: 64 }}>🪔</Typography>
                            }
                        </Box>
                    )
                }
            </Box>

            {/* ── BODY ── */}
            <Box sx={{ px: bodyPaddingX, pt: '10px', pb: '1px' }}>

                {/* TITLE + VIEWS BADGE */}
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography
                        {...(!isLoading && service?.id && !singleAction && !actionUrl
                            ? { component: Link, href: `/offline-puja-services/${service.id}`, prefetch: false }
                            : {})}
                        sx={{
                            fontSize: titleFontSize, fontWeight: 700, color: '#2d1a06', lineHeight: 1.3,
                            textDecoration: 'none'
                        }}
                    >
                        {isLoading ? <Skeleton width={140} /> : service?.name || 'Pooja Service'}
                    </Typography>

                    {!isLoading && (
                        <Stack direction="row" alignItems="center" spacing={0.5} sx={{
                            background: '#B34F00',
                            borderRadius: '20px',
                            px: compact ? 1 : 1.2, py: compact ? 0.4 : 0.5,
                            mr: 1,
                            flexShrink: 0
                        }}>
                            <FiEye size={compact ? 12 : 14} color="#fff" />
                            <Typography sx={{ fontSize: badgeFontSize, fontWeight: 600, color: '#fff', lineHeight: 1 }}>
                                {views}
                            </Typography>
                        </Stack>
                    )}
                </Stack>

                {/* PRICE + DURATION in same row */}
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: '14px' }}>
                    {isLoading
                        ? <Skeleton width={120} />
                        : (
                            <Stack direction="row" alignItems="baseline" spacing={1}>
                                <Typography sx={{ fontSize: priceFontSize, fontWeight: 700, color: '#1a1a1a' }}>
                                    ₹{salePrice.toLocaleString('en-IN')}
                                </Typography>
                                {shouldShow && (
                                    <Typography sx={{ fontSize: originalPriceFontSize, color: '#6B6B6B', textDecoration: 'line-through' }}>
                                        ₹{regularPrice.toLocaleString('en-IN')}
                                    </Typography>
                                )}
                            </Stack>
                        )
                    }

                    {!isLoading && (
                        <Stack direction="row" alignItems="center" spacing={0.6} sx={{
                            background: '#fff3e0',
                            border: '1.5px solid #fbc97a',
                            borderRadius: '20px',
                            px: compact ? 1 : 1.2, py: 0.4,
                            flexShrink: 0
                        }}>
                            <MdAccessTime size={compact ? 12 : 13} color="#fb8b05" />
                            <Typography sx={{ fontSize: durationFontSize, fontWeight: 600, color: '#b86000', lineHeight: 1 }}>
                                {(isOnlineCard && service?.onlineDuration) || service?.duration || '3 – 4 hrs'}
                            </Typography>
                        </Stack>
                    )}
                </Stack>
            </Box>

            {/* ── BUTTONS ── */}
            <Stack direction="row" spacing={buttonsSpacing} sx={{ px: buttonsPaddingX, pb: buttonsPaddingBottom, pt: '5px' }}>
                {isLoading
                    ? <Skeleton width="100%" height={46} sx={{ borderRadius: '50px' }} />
                    : singleAction
                        ? (
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={handleOpen}
                                sx={{
                                    borderRadius: '50px',
                                    textTransform: 'none',
                                    background: '#B34F00',
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: buttonFontSize,
                                    py: buttonPaddingY,
                                    boxShadow: 'none',
                                    '&:hover': {
                                        background: '#944100',
                                        boxShadow: 'none'
                                    }
                                }}
                            >
                                {actionLabel}
                            </Button>
                        )
                        : (
                            <>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    onClick={handleOpen}
                                    sx={{
                                        borderRadius: '50px',
                                        textTransform: 'none',
                                        border: '2px solid #B34F00',
                                        color: '#B34F00',
                                        fontWeight: 700,
                                        fontSize: buttonFontSize,
                                        py: buttonPaddingY,
                                        background: 'transparent',
                                        '&:hover': {
                                            border: '2px solid #944100',
                                            background: 'rgba(179,79,0,0.07)'
                                        }
                                    }}
                                >
                                    View Details
                                </Button>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    onClick={handleOpen}
                                    sx={{
                                        borderRadius: '50px',
                                        textTransform: 'none',
                                        background: '#B34F00',
                                        color: '#fff',
                                        fontWeight: 700,
                                        fontSize: buttonFontSize,
                                        py: buttonPaddingY,
                                        boxShadow: 'none',
                                        '&:hover': {
                                            background: '#944100',
                                            boxShadow: 'none'
                                        }
                                    }}
                                >
                                    Book Now
                                </Button>
                            </>
                        )
                }
            </Stack>

            {hasVariants && variantsOpen && (
                <PujaVariantsDialog
                    open={variantsOpen}
                    onClose={() => setVariantsOpen(false)}
                    service={service}
                    mode={effectiveMode}
                    {...(profileVariants.length > 0
                        ? {
                            variants: profileVariants,
                            onSelect: (variant) => {
                                if (typeof onVariantSelect === 'function') {
                                    onVariantSelect(variant, effectiveMode);
                                }
                            }
                        }
                        : {})}
                />
            )}

            <PujaModeDialog
                open={modeDialogOpen}
                onClose={() => setModeDialogOpen(false)}
                serviceName={serviceName}
                onSelectMode={handleModeSelect}
            />
        </Card>
    );
}