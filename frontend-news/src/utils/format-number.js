import { replace } from 'lodash';
import numeral from 'numeral';

// ----------------------------------------------------------------------

const locale = 'en-IN';
export function fCurrency(number, cur) {
  const code = !cur || String(cur).toUpperCase() === 'USD' ? 'INR' : cur;
  const currency = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code
  });

  return currency.format(Number(number || 0)).replace(/\$/g, '₹');
}

export function fPercent(number) {
  return numeral(number / 100).format('0.0%');
}

export function fNumber(number) {
  return numeral(number).format();
}

export function fShortenNumber(number) {
  return replace(numeral(number).format('0.00a'), '.00', '');
}

export function fData(number) {
  return numeral(number).format('0.0 b');
}
