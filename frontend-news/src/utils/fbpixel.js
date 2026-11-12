// Thin wrapper around the Meta Pixel (fbq). Pixel / dataset ID is set in
// src/components/FacebookPixel.js (2070607706886898).
//
// - Safe on the server (no-ops) and safe if the pixel is blocked by an ad-blocker.
// - Retries for ~5s if fbq is not ready yet (page effects can run before the
//   pixel component has initialised it on the very first load).
// - `dedupeKey` makes sure an event (e.g. Purchase) is sent only once per
//   browser tab session, even if the page re-renders or is refreshed.

export const FB_CURRENCY = 'INR';

const send = (name, params, dedupeKey, tries) => {
  try {
    if (typeof window.fbq === 'function') {
      if (dedupeKey) {
        const k = `fb_evt_${name}_${dedupeKey}`;
        if (window.sessionStorage.getItem(k)) return;
        window.sessionStorage.setItem(k, '1');
      }
      window.fbq('track', name, params);
      return;
    }
    if (tries < 20) setTimeout(() => send(name, params, dedupeKey, tries + 1), 250);
  } catch (e) {
    // tracking must never break the site
  }
};

export const fbEvent = (name, params = {}, { dedupeKey } = {}) => {
  if (typeof window === 'undefined') return;
  send(name, params, dedupeKey, 0);
};