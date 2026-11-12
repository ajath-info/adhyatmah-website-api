'use client';
import { useEffect } from 'react';
import { fbEvent, FB_CURRENCY } from 'src/utils/fbpixel';

// Fires the Meta Pixel "Purchase" event once for an order (de-duplicated per tab
// session so a refresh of the confirmation page does not count it again).
export default function PurchaseTracker({ order }) {
  const orderId = order?._id || order?.orderNo;

  useEffect(() => {
    if (!orderId) return;
    const items = order?.items || [];
    fbEvent(
      'Purchase',
      {
        content_ids: items.map((i) => i.pid).filter(Boolean),
        content_type: 'product',
        contents: items.filter((i) => i.pid).map((i) => ({ id: i.pid, quantity: i.quantity })),
        num_items: order?.totalItems,
        value: Number(order?.total) || 0,
        currency: FB_CURRENCY
      },
      { dedupeKey: String(orderId) }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  return null;
}