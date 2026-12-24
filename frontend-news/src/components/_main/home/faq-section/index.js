'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Chip,
  Collapse,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { MdAdd, MdRemove } from 'react-icons/md';
import { IoSearch } from 'react-icons/io5';

const ORANGE = '#E87722';

const FAQS = [
  {
    category: 'Booking',
    question: 'How can I book a pandit online through Adhyatmah?',
    plainAnswer:
      "Select your preferred puja, choose a verified pandit, pick your date and location, and complete your booking through Adhyatmah's online pandit booking platform.",
    answer: (
      <>
        Select your preferred puja, choose a verified pandit, pick your date and location, and
        complete your booking through Adhyatmah&apos;s{' '}
        <Typography
          component={Link}
          href="/book-pandit-online"
          sx={{ fontSize: 'inherit', fontWeight: 600, color: ORANGE, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
        >
          online pandit booking platform
        </Typography>
        .
      </>
    )
  },
  {
    category: 'Trust',
    question: 'Are the pandits verified?',
    plainAnswer: 'Yes. All listed pandits are verified and experienced in performing traditional Hindu rituals.',
    answer: 'Yes. All listed pandits are verified and experienced in performing traditional Hindu rituals.'
  },
  {
    category: 'Online Puja',
    question: 'Can I book an online puja?',
    plainAnswer: 'Yes. Online puja services are available for devotees who are unable to attend the ceremony in person.',
    answer: 'Yes. Online puja services are available for devotees who are unable to attend the ceremony in person.'
  },
  {
    category: 'Store',
    question: 'Do you provide puja samagri?',
    plainAnswer: 'Yes. You can purchase puja samagri, puja kits, Rudraksha, idols, and other spiritual products through Adhyatmah.',
    answer: 'Yes. You can purchase puja samagri, puja kits, Rudraksha, idols, and other spiritual products through Adhyatmah.'
  },
  {
    category: 'Booking',
    question: 'Which Hindu pujas can I book through Adhyatmah?',
    plainAnswer:
      'You can book Griha Pravesh, Satyanarayan Katha, Rudrabhishek, Ganesh Puja, Lakshmi Puja, Marriage Puja, Mundan, Namkaran, and many other Vedic rituals through our Pandit Booking Service.',
    answer: (
      <>
        You can book Griha Pravesh, Satyanarayan Katha, Rudrabhishek, Ganesh Puja, Lakshmi Puja,
        Marriage Puja, Mundan, Namkaran, and many other Vedic rituals through our{' '}
        <Typography
          component={Link}
          href="/book-pandit-online"
          sx={{ fontSize: 'inherit', fontWeight: 600, color: ORANGE, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
        >
          Pandit Booking Service
        </Typography>
        .
      </>
    )
  },
  {
    category: 'Booking',
    question: 'Can I choose a pandit based on language or location?',
    plainAnswer: 'Yes. You can select a pandit based on language, experience, and availability.',
    answer: 'Yes. You can select a pandit based on language, experience, and availability.'
  },
  {
    category: 'Online Puja',
    question: 'Do you offer online puja services outside India?',
    plainAnswer: 'Yes. Devotees across the world can participate in traditional Hindu rituals through our online puja services.',
    answer: 'Yes. Devotees across the world can participate in traditional Hindu rituals through our online puja services.'
  },
  {
    category: 'Trust',
    question: 'How do I get support after booking?',
    plainAnswer: 'Our support team is available to assist you before, during, and after your booking to ensure a smooth experience.',
    answer: 'Our support team is available to assist you before, during, and after your booking to ensure a smooth experience.'
  }
];

const CATEGORIES = ['All', 'Booking', 'Online Puja', 'Store', 'Trust'];

function FaqRow({ faq, isOpen, onToggle, id }) {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: isOpen ? 'rgba(232,119,34,0.48)' : 'divider',
        boxShadow: isOpen ? '0 8px 22px rgba(232,119,34,0.12)' : '0 2px 8px rgba(0,0,0,0.04)',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
        overflow: 'hidden'
      }}
    >
      <Box
        component="button"
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={id}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          border: 0,
          bgcolor: 'transparent',
          cursor: 'pointer',
          textAlign: 'left',
          px: { xs: 2, md: 2.5 },
          py: 1.75,
          '&:hover .faq-question': { color: ORANGE }
        }}
      >
        <Typography
          className="faq-question"
          sx={{
            fontWeight: 600,
            fontSize: { xs: 13.5, md: 14.5 },
            color: isOpen ? ORANGE : 'text.primary',
            transition: 'color 0.2s ease'
          }}
        >
          {faq.question}
        </Typography>
        <Stack
          alignItems="center"
          justifyContent="center"
          sx={{
            flexShrink: 0,
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: '1.5px solid',
            borderColor: ORANGE,
            color: ORANGE,
            bgcolor: isOpen ? 'rgba(232,119,34,0.12)' : 'transparent'
          }}
        >
          {isOpen ? <MdRemove size={15} /> : <MdAdd size={15} />}
        </Stack>
      </Box>
      <Collapse in={isOpen} timeout={220} unmountOnExit id={id}>
        <Typography
          sx={{
            fontSize: { xs: 12.5, md: 13.5 },
            color: 'text.secondary',
            lineHeight: 1.7,
            px: { xs: 2, md: 2.5 },
            pb: 2,
            pr: { xs: 2.5, md: 6 }
          }}
        >
          {faq.answer}
        </Typography>
      </Collapse>
    </Box>
  );
}

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((faq) => {
      const catOk = category === 'All' || faq.category === category;
      const textOk =
        !q ||
        faq.question.toLowerCase().includes(q) ||
        faq.plainAnswer.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [query, category]);

  return (
    <Box
      sx={{
        width: '100%',
        borderRadius: 4,
        px: { xs: 2.5, md: 5 },
        py: { xs: 3.5, md: 5 },
        bgcolor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(232,119,34,0.08)' : '#FBEBDA',
        border: '1px solid',
        borderColor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(245,193,115,0.16)' : 'rgba(232,119,34,0.18)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <Grid container spacing={{ xs: 3, md: 5 }} alignItems="flex-start">
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2}>
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 24, sm: 28, md: 32 },
                fontWeight: 800,
                color: 'text.primary',
                lineHeight: 1.2
              }}
            >
              Frequently asked questions
            </Typography>
            <Typography sx={{ fontSize: { xs: 13.5, md: 14.5 }, color: 'text.secondary', lineHeight: 1.7, maxWidth: 400 }}>
              Quick answers on pandit booking, online puja rituals, samagri delivery, and support.
            </Typography>

            <TextField
              size="small"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpenIndex(0);
              }}
              placeholder="Search questions..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <IoSearch size={17} color={ORANGE} />
                  </InputAdornment>
                ),
                sx: {
                  bgcolor: 'background.paper',
                  borderRadius: 2.5
                }
              }}
            />

            <Stack direction="row" flexWrap="wrap" gap={0.85}>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <Chip
                    key={cat}
                    label={cat}
                    clickable
                    size="small"
                    onClick={() => {
                      setCategory(cat);
                      setOpenIndex(0);
                    }}
                    sx={{
                      fontWeight: 700,
                      bgcolor: active ? ORANGE : 'background.paper',
                      color: active ? '#fff' : 'text.primary',
                      border: '1px solid',
                      borderColor: active ? ORANGE : 'divider',
                      '&:hover': { bgcolor: active ? '#C5651D' : 'rgba(232,119,34,0.1)' }
                    }}
                  />
                );
              })}
            </Stack>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', mt: 2 }}>
              <Box
                component="img"
                src="/images/faq.webp"
                alt="Frequently asked questions about Adhyatmah pandit booking"
                loading="lazy"
                decoding="async"
                sx={{ width: '100%', maxWidth: 420, height: 'auto', borderRadius: 3 }}
              />
            </Box>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={1.5}>
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => (
                <FaqRow
                  key={faq.question}
                  id={`faq-panel-${index}`}
                  faq={faq}
                  isOpen={openIndex === index}
                  onToggle={() => setOpenIndex((prev) => (prev === index ? -1 : index))}
                />
              ))
            ) : (
              <Typography sx={{ color: 'text.secondary', py: 3, textAlign: 'center', fontWeight: 600 }}>
                No matching questions found. Try another keyword or chat with us on WhatsApp.
              </Typography>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
