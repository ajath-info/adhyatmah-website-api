import React from 'react';
import { Box, Card, Stack, Typography } from '@mui/material';

// Compact, factual bottom guide block for hub pages (placed after the main
// grid/tool so above-the-fold UI stays unchanged). Uses only plain semantic
// HTML/MUI so Googlebot sees all copy in the initial server HTML.
export default function PageInfoSection({ heading, intro, faqs = [] }) {
  return (
    <Card
      component="section"
      elevation={0}
      sx={{
        mt: 5,
        mb: 3,
        p: { xs: 2.5, md: 3.5 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
        {heading}
      </Typography>
      {intro && (
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, mb: faqs.length ? 2.5 : 0, maxWidth: 980 }}>
          {intro}
        </Typography>
      )}
      {faqs.length > 0 && (
        <Stack spacing={1.5}>
          {faqs.map((item) => (
            <Box key={item.q} sx={{ pt: 1.25, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography component="h3" variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                {item.q}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {item.a}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Card>
  );
}
