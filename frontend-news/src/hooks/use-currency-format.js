import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';

export const useCurrencyFormat = (mode = 'selected', customCurrency = '') => {
  const { currency, baseCurrency } = useSelector((state) => state.settings);
  const [formatter, setFormatter] = useState(null);
  const locale = 'en-IN';

  useEffect(() => {
    let selectedCurrency;

    switch (mode) {
      case 'base':
        selectedCurrency = baseCurrency || 'INR';
        break;
      case 'custom':
        selectedCurrency = customCurrency || 'INR';
        break;
      case 'selected':
      default:
        selectedCurrency = currency || 'INR';
        break;
    }

    if (selectedCurrency && selectedCurrency.toUpperCase() === 'USD') {
      selectedCurrency = 'INR';
    }

    if (selectedCurrency && locale) {
      setFormatter(
        new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: selectedCurrency
        })
      );
    }
  }, [currency, baseCurrency, locale, mode, customCurrency]);

  const formatCurrency = (number) => {
    const val = Number(number || 0);
    if (!formatter) return `₹${val.toLocaleString('en-IN')}`;
    const formatted = formatter.format(val);
    return formatted.replace(/\$/g, '₹').replace(/\bUSD\b/g, 'INR').trim();
  };

  return formatCurrency;
};
