'use client';
import React, { useState, useEffect } from 'react';
// mui
import { Card, Grid } from '@mui/material';

import ProductDetailsSlider from '@/components/carousels/product-details-slider';
import ProductDetailsSumary from 'src/components/_main/product/summary';
import { fbEvent, FB_CURRENCY } from 'src/utils/fbpixel';

export default function ProductDetail({ ...props }) {
  const { data, brand, category, totalRating, totalReviews, slug, isDialog, isSimpleProduct } = props;
  const [selectedVariant, setSelectedVariant] = useState(data?.variants[0]?.name || '');

  // Meta Pixel: ViewContent (full product page only, not the quick-view dialog)
  useEffect(() => {
    if (isDialog || !data?._id) return;
    const price = data.salePrice || data.price || data.variants?.[0]?.salePrice || data.variants?.[0]?.price || 0;
    fbEvent('ViewContent', {
      content_ids: [data._id],
      content_name: data.name,
      content_type: 'product',
      value: Number(price) || 0,
      currency: FB_CURRENCY
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?._id]);
  return (
    <Card
      sx={{
        p: 2,
        mt: isDialog ? 0 : 0,
        borderWidth: 0,
        bgcolor: 'background.paper',
        mb: isDialog ? 0 : 0
      }}
    >
      <Grid container spacing={3}>
        <Grid
          size={{
            xs: 12,
            sm: 6,
            md: 5,
            lg: 5
          }}
        >
          <ProductDetailsSlider
            id={data._id}
            isSimpleProduct={isSimpleProduct}
            slug={slug}
            product={data}
            selectedVariant={selectedVariant}
          />
        </Grid>
        <Grid
          size={{
            xs: 12,
            sm: 6,
            md: 7,
            lg: 7
          }}
        >
          <ProductDetailsSumary
            setSelectedVariant={setSelectedVariant}
            selectedVariant={selectedVariant}
            id={data?.id}
            product={data}
            brand={brand}
            category={category}
            totalRating={totalRating}
            totalReviews={totalReviews}
            isSimpleProduct={isSimpleProduct}
          />
        </Grid>
      </Grid>
    </Card>
  );
}