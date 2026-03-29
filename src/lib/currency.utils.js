/**
 * Currency Utilities (Frontend)
 * Handles currency formatting and conversion for Nigerian Naira (NGN)
 */

const CURRENCY_CONFIG = {
  symbol: '₦',
  code: 'NGN',
  name: 'Nigerian Naira',
  decimals: 2,
};

/**
 * Format amount to currency string
 * @param {number} amount - Amount in smallest unit (kobo)
 * @param {object} options - Formatting options
 */
export const formatCurrency = (amount, options = {}) => {
  const { symbol = true, code = false, decimals = 2 } = options;

  if (!amount && amount !== 0) {
    return `${symbol ? CURRENCY_CONFIG.symbol : ''}0.00`;
  }

  // Convert kobo to naira if needed (amount should already be in naira)
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(numAmount)) {
    return `${symbol ? CURRENCY_CONFIG.symbol : ''}0.00`;
  }

  const formatted = numAmount.toLocaleString('en-NG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  let result = '';

  if (symbol) {
    result = `${CURRENCY_CONFIG.symbol}${formatted}`;
  } else if (code) {
    result = `${CURRENCY_CONFIG.code} ${formatted}`;
  } else {
    result = formatted;
  }

  return result;
};

/**
 * Format amount as currency (alias)
 */
export const currencyFormat = (amount, options = {}) => {
  return formatCurrency(amount, options);
};

/**
 * Parse currency string to number
 */
export const parseCurrency = (currencyString) => {
  if (!currencyString) return 0;

  // Remove currency symbol and code
  let cleaned = currencyString
    .replace(/₦/g, '')
    .replace(/NGN/g, '')
    .trim();

  // Remove thousands separator
  cleaned = cleaned.replace(/,/g, '');

  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

/**
 * Format amount for display in tables/lists
 */
export const formatAmountCompact = (amount) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (num >= 1000000) {
    return `${CURRENCY_CONFIG.symbol}${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${CURRENCY_CONFIG.symbol}${(num / 1000).toFixed(1)}K`;
  }

  return formatCurrency(num);
};

/**
 * Get currency metadata
 */
export const getCurrencyInfo = () => {
  return { ...CURRENCY_CONFIG };
};

/**
 * Check if amount is valid
 */
export const isValidAmount = (amount, minAmount = 0, maxAmount = Infinity) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(num)) return false;
  if (num < minAmount || num > maxAmount) return false;

  return true;
};

/**
 * Calculate percentage of amount
 */
export const calculatePercentage = (amount, percentage) => {
  return (amount * percentage) / 100;
};

/**
 * Add percentage to amount
 */
export const addPercentage = (amount, percentage) => {
  return amount + calculatePercentage(amount, percentage);
};

/**
 * Subtract percentage from amount
 */
export const subtractPercentage = (amount, percentage) => {
  return amount - calculatePercentage(amount, percentage);
};

/**
 * Format for API (convert to smallest unit if needed)
 */
export const formatForAPI = (amount) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  // Return as integer (naira)
  return Math.round(num);
};

/**
 * Format from API (if API returns in kobo, convert to naira)
 */
export const formatFromAPI = (amount) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  // Assuming API returns in naira already
  return num;
};

export default {
  formatCurrency,
  currencyFormat,
  parseCurrency,
  formatAmountCompact,
  getCurrencyInfo,
  isValidAmount,
  calculatePercentage,
  addPercentage,
  subtractPercentage,
  formatForAPI,
  formatFromAPI,
};
