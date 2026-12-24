import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';

export const useCurrencyFormat = () => {
  const [formatter, setFormatter] = useState(null);
  const locale = 'en-IN';

  useEffect(() => {
    setFormatter(
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'INR'
      })
    );
  }, [locale]);

  const formatCurrency = (number) => {
    const val = Number(number || 0);
    if (!formatter) return `₹${val.toLocaleString('en-IN')}`;
    return formatter.format(val).trim();
  };

  return formatCurrency;
};
