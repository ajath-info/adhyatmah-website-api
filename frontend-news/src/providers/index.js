import React from 'react';
import ReduxProvider from './redux';
import MuiThemeProvider from './theme';
import { Toaster } from 'react-hot-toast';
import QueryClientProvider from './query-client';
import AuthProvider from './auth';
import { Figtree, Montserrat, Open_Sans, Roboto } from 'next/font/google';
import Progress from './progress';

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap'
});

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  preload: false
});

const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  display: 'swap',
  preload: false
});
export default function index({ children, isAuth, theme, baseCurrency, cloudName, preset, shippingFee, initialThemeMode }) {
  return (
    <QueryClientProvider>
      <ReduxProvider>
        <AuthProvider isAuth={isAuth}>
          <MuiThemeProvider
            baseCurrency={baseCurrency}
            palette={theme.palette}
            fontFamily={theme.fontFamily}
            initialThemeMode={initialThemeMode}
            fontFamilies={{
              figtree,
              montserrat,
              roboto,
              'open-sans': openSans
            }}
            cloudName={cloudName}
            preset={preset}
            shippingFee={shippingFee}
          >
            <Progress>
              <Toaster position={'top-center'} />
              {children}
            </Progress>
          </MuiThemeProvider>
        </AuthProvider>
      </ReduxProvider>
      {/* status live or offline status */}
    </QueryClientProvider>
  );
}
