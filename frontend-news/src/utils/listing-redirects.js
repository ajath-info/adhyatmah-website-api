const baseUrl = process.env.NEXT_PUBLIC_API_URL;

// kind: 'subcategory' | 'childcategory'  (query-param names used by /api/products)
export async function getListingProductInfo(kind, slug) {
    if (!baseUrl || !slug) return null;
    try {
        const res = await fetch(`${baseUrl}/api/products?${kind}=${encodeURIComponent(slug)}&limit=1`, {
            next: { revalidate: 60 }
        });
        if (!res.ok) return null;
        const json = await res.json();
        if (!json?.success) return null;
        return { total: Number(json.total) || 0, firstSlug: json.data?.[0]?.slug || null };
    } catch (err) {
        console.warn('listing-redirects: failed to read product count', err);
        return null; // fail open: unknown -> leave the page alone
    }
}

/**
 * @returns {{action: 'redirect', to: string} | {action: 'noindex'} | {action: 'keep'}}
 */
export function decideListing(info, hasChildren) {
    if (!info || hasChildren) return { action: 'keep' };
    if (info.total === 1 && info.firstSlug) return { action: 'redirect', to: `/product/${info.firstSlug}` };
    if (info.total === 0) return { action: 'noindex' };
    return { action: 'keep' };
}