'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  Box,
  Stack,
  Typography,
  InputBase,
  IconButton,
  Chip,
  Divider,
  CircularProgress,
  alpha
} from '@mui/material';
import { IoSearch, IoClose, IoMic, IoMicOff, IoTrendingUp, IoTimeOutline, IoArrowForward } from 'react-icons/io5';
import { GiFireBowl, GiShoppingBag } from 'react-icons/gi';
import { MdVerified } from 'react-icons/md';
import * as api from 'src/services';

const HISTORY_KEY = 'adhyatmah_search_history_v1';

const POPULAR_SEARCHES = [
  'Griha Pravesh Puja',
  'Satyanarayan Katha',
  'Rudrabhishek',
  'Rudraksha Mala',
  'Puja Kit',
  'Navgraha Shanti',
  'Mahamrityunjaya Jaap',
  'Brass Diya'
];

const QUICK_ROUTES = [
  { label: 'Book Pandit Online', href: '/book-pandit-online', icon: MdVerified },
  { label: 'Offline Puja Services', href: '/offline-puja-services', icon: GiFireBowl },
  { label: 'Puja Combos', href: '/puja-combos', icon: GiFireBowl },
  { label: 'Spiritual Store', href: '/products', icon: GiShoppingBag }
];

export default function SmartSearchDialog({ open, onClose }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ products: [], categories: [], shops: [], services: [] });
  const [history, setHistory] = useState([]);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setSpeechSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      if (Array.isArray(saved)) setHistory(saved.slice(0, 6));
    } catch {
      setHistory([]);
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
    setQuery('');
    setResults({ products: [], categories: [], shops: [], services: [] });
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setListening(false);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) {
      setResults({ products: [], categories: [], shops: [], services: [] });
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await api.search({ query: trimmed });
        if (!cancelled) {
          setResults({
            products: Array.isArray(res?.products) ? res.products.slice(0, 5) : [],
            categories: Array.isArray(res?.categories) ? res.categories.slice(0, 4) : [],
            shops: Array.isArray(res?.shops) ? res.shops.slice(0, 4) : [],
            services: Array.isArray(res?.services) ? res.services.slice(0, 4) : []
          });
        }
      } catch {
        if (!cancelled) {
          setResults({ products: [], categories: [], shops: [], services: [] });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open]);

  const saveHistory = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...history.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleSubmit = (termOverride) => {
    const term = (termOverride ?? query).trim();
    if (!term) return;
    saveHistory(term);
    onClose();
    if (/puja|katha|havan|jaap|shanti|pandit|pravesh|abhishek/i.test(term)) {
      router.push(`/offline-puja-services?search=${encodeURIComponent(term)}`);
    } else {
      router.push(`/products?search=${encodeURIComponent(term)}`);
    }
  };

  const handleVoice = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setQuery(transcript);
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  };

  const hasResults =
    results.products.length > 0 ||
    results.categories.length > 0 ||
    results.shops.length > 0 ||
    results.services.length > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-label="Global search"
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          overflow: 'hidden',
          mt: { xs: 2, md: 6 },
          verticalAlign: 'top',
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 24px 64px rgba(0,0,0,0.28)'
        }
      }}
    >
      {/* Search Input Bar */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{
          px: 2.25,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <IoSearch size={20} color="#E87722" style={{ flexShrink: 0 }} />
        <InputBase
          inputRef={inputRef}
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Search Pandits, Pujas, Rudraksha, Puja Kits..."
          sx={{ fontSize: 15, fontWeight: 500, color: 'text.primary' }}
        />

        {loading && <CircularProgress size={18} sx={{ color: '#E87722', flexShrink: 0 }} />}

        {speechSupported && (
          <IconButton
            onClick={handleVoice}
            size="small"
            aria-label={listening ? 'Stop voice search' : 'Start voice search'}
            sx={{
              color: listening ? '#fff' : 'text.secondary',
              bgcolor: listening ? '#E87722' : 'transparent',
              '&:hover': { bgcolor: listening ? '#C5651D' : (t) => alpha(t.palette.primary.main, 0.1) }
            }}
          >
            {listening ? <IoMicOff size={18} /> : <IoMic size={18} />}
          </IconButton>
        )}

        <IconButton
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onClose();
          }}
          size="small"
          aria-label="Close search"
        >
          <IoClose size={20} />
        </IconButton>
      </Stack>

      <DialogContent sx={{ p: 2.5, maxHeight: '68vh', overflowY: 'auto' }}>
        {query.trim().length >= 2 ? (
          <Stack spacing={2.5}>
            {!loading && !hasResults && (
              <Stack alignItems="center" spacing={1} sx={{ py: 4, textAlign: 'center' }}>
                <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>
                  No instant matches for &ldquo;{query}&rdquo;
                </Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  Press Enter to search across all products &amp; puja services.
                </Typography>
              </Stack>
            )}

            {results.products.length > 0 && (
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', mb: 1 }}>
                  Spiritual Products
                </Typography>
                <Stack spacing={0.75}>
                  {results.products.map((product) => (
                    <Stack
                      key={product._id || product.slug}
                      component={Link}
                      href={`/product/${product.slug}`}
                      onClick={() => {
                        saveHistory(product.name);
                        onClose();
                      }}
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        textDecoration: 'none',
                        color: 'text.primary',
                        transition: 'background 0.15s ease',
                        '&:hover': { bgcolor: (t) => alpha(t.palette.primary.main, 0.08) }
                      }}
                    >
                      <Box
                        component="img"
                        src={product.images?.[0]?.url || product.image?.url || '/images/hero-banner1.webp'}
                        alt={product.name}
                        sx={{ width: 42, height: 42, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography noWrap sx={{ fontSize: 13.5, fontWeight: 600 }}>
                          {product.name}
                        </Typography>
                        {(product.salePrice || product.price) && (
                          <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#E87722' }}>
                            ₹{Number(product.salePrice || product.price).toLocaleString('en-IN')}
                          </Typography>
                        )}
                      </Box>
                      <IoArrowForward size={14} color="#E87722" />
                    </Stack>
                  ))}
                </Stack>
              </Box>
            )}

            {results.categories.length > 0 && (
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', mb: 1 }}>
                  Categories
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {results.categories.map((cat) => (
                    <Chip
                      key={cat._id || cat.slug}
                      component={Link}
                      href={`/products?category=${cat.slug}`}
                      clickable
                      label={cat.name}
                      onClick={onClose}
                      sx={{ fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              </Box>
            )}

            {results.shops.length > 0 && (
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', mb: 1 }}>
                  Shops &amp; Sellers
                </Typography>
                <Stack spacing={0.75}>
                  {results.shops.map((shop) => (
                    <Stack
                      key={shop._id || shop.slug}
                      component={Link}
                      href={`/shops/${shop.slug}`}
                      onClick={onClose}
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      sx={{
                        px: 1.25,
                        py: 1,
                        borderRadius: 2,
                        textDecoration: 'none',
                        color: 'text.primary',
                        '&:hover': { bgcolor: (t) => alpha(t.palette.primary.main, 0.08) }
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{shop.title || shop.name}</Typography>
                      <IoArrowForward size={14} color="#E87722" />
                    </Stack>
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        ) : (
          <Stack spacing={2.5}>
            {history.length > 0 && (
              <Box>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <IoTimeOutline size={15} color="#E87722" />
                    <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary' }}>
                      Recent Searches
                    </Typography>
                  </Stack>
                  <Typography
                    component="button"
                    type="button"
                    onClick={clearHistory}
                    sx={{
                      border: 0,
                      bgcolor: 'transparent',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#E87722',
                      cursor: 'pointer'
                    }}
                  >
                    Clear
                  </Typography>
                </Stack>
                <Stack direction="row" flexWrap="wrap" gap={0.85}>
                  {history.map((item) => (
                    <Chip
                      key={item}
                      label={item}
                      size="small"
                      clickable
                      onClick={() => {
                        setQuery(item);
                        handleSubmit(item);
                      }}
                      sx={{ fontWeight: 500 }}
                    />
                  ))}
                </Stack>
              </Box>
            )}

            <Box>
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 1.25 }}>
                <IoTrendingUp size={15} color="#E87722" />
                <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary' }}>
                  Popular &amp; Trending
                </Typography>
              </Stack>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {POPULAR_SEARCHES.map((term) => (
                  <Chip
                    key={term}
                    label={term}
                    clickable
                    variant="outlined"
                    onClick={() => {
                      setQuery(term);
                      handleSubmit(term);
                    }}
                    sx={{
                      fontWeight: 600,
                      fontSize: 12.5,
                      borderColor: 'rgba(232,119,34,0.32)',
                      '&:hover': { bgcolor: 'rgba(232,119,34,0.1)', borderColor: '#E87722' }
                    }}
                  />
                ))}
              </Stack>
            </Box>

            <Divider />

            <Box>
              <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', mb: 1.25 }}>
                Quick Destinations
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {QUICK_ROUTES.map(({ label, href, icon: Icon }) => (
                  <Stack
                    key={href}
                    component={Link}
                    href={href}
                    onClick={onClose}
                    direction="row"
                    alignItems="center"
                    spacing={0.85}
                    sx={{
                      px: 1.5,
                      py: 0.9,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      textDecoration: 'none',
                      color: 'text.primary',
                      fontSize: 13,
                      fontWeight: 600,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: '#E87722',
                        bgcolor: 'rgba(232,119,34,0.08)',
                        color: '#E87722'
                      }
                    }}
                  >
                    <Icon size={15} color="#E87722" />
                    <span>{label}</span>
                  </Stack>
                ))}
              </Stack>
            </Box>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}
