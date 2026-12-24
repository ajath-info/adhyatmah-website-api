/**
 * Inserts Cloudinary delivery transformations (f_auto, q_auto, w_<width>)
 * after `/image/upload/` when the URL is on res.cloudinary.com and has no
 * existing transformation segment.
 */
export function optimizeCloudinaryUrl(url, width = 600) {
  if (typeof url !== 'string' || !url.includes('res.cloudinary.com')) return url;
  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const after = url.slice(idx + marker.length);
  const firstSegment = after.split('/')[0] || '';
  const isVersion = /^v\d+$/.test(firstSegment);
  const hasTransform = !isVersion && /(?:^|,)(?:f|q|w|h|c|ar|dpr|e|g|b|r)_/.test(firstSegment);
  if (hasTransform) return url;

  return `${url.slice(0, idx + marker.length)}f_auto,q_auto,w_${width}/${after}`;
}
