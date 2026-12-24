import { useSelector } from 'react-redux';

export const useCurrencyConvert = () => {
  const convertCurrency = (number) => {
    return Number(number || 0);
  };
  return convertCurrency;
};
