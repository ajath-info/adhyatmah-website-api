import * as React from 'react';
import Script from 'next/script';
import { cookies } from 'next/headers';
import Providers from 'src/providers';
import { GoogleAnalytics } from '@next/third-parties/google';
import FacebookPixel from 'src/components/FacebookPixel';
import { CANONICAL_ORIGIN } from 'src/utils/seo';
import 'simplebar-react/dist/simplebar.min.css';

// API services (direct fetch here or via service layer)
const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export const revalidate = 60; // ISR: Revalidate every 60 seconds
export async function generateMetadata() {
  const res = await fetch(`${baseUrl}/api/settings/main`, {
    next: { revalidate: 60 }
  });

  const { data } = await res.json();

  const seo = data.seo || {};

  return {
    // Must be the www host: adhyatmah.com and www.adhyatmah.com both answer, and
    // every relative canonical/OG URL in the app is resolved against this value.
    // Pointing it at the non-www host meant the site advertised the wrong origin.
    metadataBase: new URL(CANONICAL_ORIGIN),
    title: seo.metaTitle || data.businessName,
    description: seo.metaDescription || seo.description || '',
    keywords: Array.isArray(seo.tags) ? seo.tags.join(', ') : '',
    icons: {
      icon: data.favicon?.url
    },
    verification: {
      google: 'NMBoUSDDc1vkJrdY6Uthn2qEYUypxtI7WZN25OsttD4'
    },
    openGraph: {
      title: seo.metaTitle || data.businessName || '',
      description: seo.metaDescription || seo.description || '',
      url: data.domainName || '',
      siteName: data.businessName || '',
      type: 'website',
      images: [data.logoLight?.url || data.logoDark?.url || data.favicon?.url]
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.metaTitle || data.businessName || '',
      description: seo.metaDescription || seo.description || '',
      images: [data.logoLight?.url || data.logoDark?.url || data.favicon?.url]
    }
  };
}

export default async function RootLayout({ children }) {
  const [mainRes, brandingRes] = await Promise.all([
    fetch(`${baseUrl}/api/settings/main`, { next: { revalidate: 60 } }),
    fetch(`${baseUrl}/api/settings/branding`, { next: { revalidate: 60 } })
  ]);
  const [{ data: main }, { data: branding }] = await Promise.all([
    mainRes.json(),
    brandingRes.json()
  ]);


  const cookieStore = await cookies();
  const initialThemeMode = cookieStore.get('themeMode')?.value;

  return (
    <html lang={'en-IN'}>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
      </head>
      <body data-new-gr-c-s-check-loaded="14.1251.0" data-gr-ext-installed="">
        {/* Google Tag Manager (lazyOnload so it doesn't compete with initial paint & hydration) */}
        <Script id="gtm-init" strategy="lazyOnload">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-WHW642B8');`}
        </Script>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WHW642B8"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          ></iframe>
        </noscript>
        {/* End Google Tag Manager (noscript) */}

        {/* SEO Fix: Organization schema — site-wide so Google can build a Knowledge Panel for the brand.
            Plain <script> (not next/script) so it's in the initial server HTML, not only after hydration.
            logo uses the real fetched branding asset, not a placeholder path. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': `${CANONICAL_ORIGIN}/#organization`,
              name: 'Adhyatmah',
              url: CANONICAL_ORIGIN,
              logo: branding?.logoLight?.url || branding?.logoDark?.url || branding?.favicon?.url || '',
              email: 'info@adhyatmah.com',
              telephone: '+91-8800828311',
              address: {
                '@type': 'PostalAddress',
                streetAddress: '108, 1st floor, Tower A, Plot No. A-40, I-THUM TOWER, Sector 62',
                addressLocality: 'Noida',
                addressRegion: 'Uttar Pradesh',
                postalCode: '201309',
                addressCountry: 'IN',
              },
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'customer support',
                telephone: '+91-8800828311',
                email: 'info@adhyatmah.com',
                areaServed: 'IN',
                availableLanguage: ['en', 'hi'],
              },
              sameAs: [
                'https://facebook.com/profile.php?id=61584256664893',
                'https://x.com/Adhyatmah15579',
                'https://instagram.com/adhyatmah',
                'https://www.linkedin.com/company/adhyatmahbharat/home/',
              ],
            }),
          }}
        />

        {/* LocalBusiness lives on the homepage only (src/app/(user)/page.js),
            with the full address. A second, thinner copy on every page named
            "Adhyatmah Bharat" with no street address gave Google two
            conflicting descriptions of the same business, so it was removed. */}

        {/* Google Site Verification - Added via metadata API */}

        {/* Meta Pixel Code */}
        <FacebookPixel />

        {/* GA4 G-HDC3JX5H1R is already loaded via GTM (GTM-WHW642B8).
            Only render @next/third-parties GoogleAnalytics if admin configures a
            separate valid G-XXXXXXXX measurement ID (never literal "********"). */}
        {/^G-[A-Z0-9]+$/i.test(String(main?.gaId || '').trim()) &&
          String(main.gaId).trim().toUpperCase() !== 'G-HDC3JX5H1R' && (
            <GoogleAnalytics gaId={String(main.gaId).trim()} />
          )}

        <Providers
          baseCurrency={main.baseCurrency}
          theme={branding.theme}
          cloudName={main.cloudName}
          preset={main.preset}
          shippingFee={main.shippingFee}
          initialThemeMode={initialThemeMode}
        >
          {children}
        </Providers>

        {/* <a
          href="https://wa.me/919452872182?text=I'm%20interested%20in%20your%20app%20services"
          className="whatsapp-button"
          title="WhatsApp"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src="/images/whatsapp.png" alt="WhatsApp" />
        </a> */}

        {/* Tawk.to Chat Script */}
        <Script
          id="tawk-to"
          strategy="lazyOnload"
        >
          {`
            var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
            (function(){
              var s1=document.createElement("script"),
                  s0=document.getElementsByTagName("script")[0];
              s1.async=true;
              s1.src='https://embed.tawk.to/6989d8ecc95f891c34af9be7/1jh17enc9';
              s1.charset='UTF-8';
              s0.parentNode.insertBefore(s1,s0);
            })();
          `}
        </Script>
        {/* Hidden Google Translate Loader */}
        <div id="google_translate_element" style={{ display: 'none' }}></div>

        <Script id="google-translate-init" strategy="lazyOnload">
          {`
            function googleTranslateElementInit() {
              new google.translate.TranslateElement(
                {
                  pageLanguage: 'en',
                  includedLanguages: 'en,hi,mr,bn,gu,or,ta,te,kn,ml',
                  autoDisplay: false,
                  layout: google.translate.TranslateElement.InlineLayout.SIMPLE
                },
                'google_translate_element'
              );
            }
            if (/googtrans=\\/en\\/(?!en(?:;|$))[a-z]{2}/i.test(document.cookie)) {
              var gt = document.createElement('script');
              gt.async = true;
              gt.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
              document.head.appendChild(gt);
            }
          `}
        </Script>
        <Script id="hide-google-translate-ui" strategy="lazyOnload">
          {`
  function hideGoogleTranslateUI() {

    if (document.getElementById('google-translate-hide-style')) return;

    const style = document.createElement('style');
    style.id = 'google-translate-hide-style';

    style.innerHTML = \`
      .skiptranslate,
      .goog-te-banner-frame,
      .goog-te-balloon-frame,
      .goog-te-gadget,
      .goog-te-gadget-icon {
        display: none !important;
      }

      iframe[src*="translate.google"],
      iframe[src*="translate.googleapis.com"] {
        display: none !important;
      }

      body {
        top: 0px !important;
      }
    \`;

    document.head.appendChild(style);
  }

  hideGoogleTranslateUI();
`}
        </Script>
      </body>
    </html>
  );
}