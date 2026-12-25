'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const FB_PIXEL_ID = '2070607706886898';

const FacebookPixel = () => {
    const pathname = usePathname();

    useEffect(() => {
        // Stub fbq immediately so early PageView / route events queue cleanly,
        // then fetch fbevents.js on idle after page load so it does not compete
        // with initial hydration & paint.
        const injectScript = () => {
            if (document.getElementById('fb-pixel-script')) return;
            const t = document.createElement('script');
            t.id = 'fb-pixel-script';
            t.async = true;
            t.src = 'https://connect.facebook.net/en_US/fbevents.js';
            const s = document.getElementsByTagName('script')[0];
            s.parentNode.insertBefore(t, s);
        };

        let scheduleInject;
        const loadFbPixel = () => {
            if (!window.fbq) {
                const n = (window.fbq = function () {
                    n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
                });
                if (!window._fbq) window._fbq = n;
                n.push = n;
                n.loaded = true;
                n.version = '2.0';
                n.queue = [];
                window.fbq('init', FB_PIXEL_ID);
            }

            scheduleInject = () => {
                if ('requestIdleCallback' in window) {
                    window.requestIdleCallback(injectScript, { timeout: 2000 });
                } else {
                    window.setTimeout(injectScript, 1500);
                }
            };

            if (document.readyState === 'complete') {
                scheduleInject();
            } else {
                window.addEventListener('load', scheduleInject, { once: true });
            }
        };

        loadFbPixel();
        return () => {
            if (scheduleInject) {
                window.removeEventListener('load', scheduleInject);
            }
        };
    }, []);

    // Track page views on route changes (client-side navigation)
    useEffect(() => {
        if (window.fbq) {
            window.fbq('track', 'PageView');
        }
    }, [pathname]);

    return (
        <noscript>
            <img
                height="1"
                width="1"
                style={{ display: 'none' }}
                src={`https://www.facebook.com/tr?id=${FB_PIXEL_ID}&ev=PageView&noscript=1`}
                alt=""
            />
        </noscript>
    );
};

export default FacebookPixel;