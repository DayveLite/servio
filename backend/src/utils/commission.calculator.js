/**
 * Commission Calculator Utility
 * Calculates platform commission and professional earnings based on professional level
 */

/**
 * Commission rates by professional level
 * Level 1-5 with different percentages
 */
const COMMISSION_RATES = {
  1: 0.25,  // 25%
  2: 0.22,  // 22%
  3: 0.20,  // 20%
  4: 0.17,  // 17%
  5: 0.15,  // 15%
};

/**
 * Get commission rate for a professional level
 * @param {number} level - Professional level (1-5)
 * @returns {number} Commission rate as decimal
 * @throws {Error} If level is invalid
 */
export const getCommissionRate = (level) => {
  const normalizedLevel = parseInt(level, 10);
  
  if (!COMMISSION_RATES[normalizedLevel]) {
    throw new Error(
      `Invalid professional level: ${level}. Must be 1-5`,
    );
  }
  
  return COMMISSION_RATES[normalizedLevel];
};

/**
 * Calculate platform commission from session amount
 * @param {number} amount - Total session amount
 * @param {number} level - Professional level
 * @returns {number} Commission amount (rounded to 2 decimals)
 */
export const calculateCommission = (amount, level) => {
  const rate = getCommissionRate(level);
  const commission = amount * rate;
  return Math.round(commission * 100) / 100; // Round to 2 decimals
};

/**
 * Calculate professional earning (amount minus commission)
 * @param {number} amount - Total session amount
 * @param {number} level - Professional level
 * @returns {number} Professional earning (rounded to 2 decimals)
 */
export const calculateProfessionalEarning = (amount, level) => {
  const commission = calculateCommission(amount, level);
  const earning = amount - commission;
  return Math.round(earning * 100) / 100;
};

/**
 * Calculate both commission and earning in one call
 * @param {number} amount - Total session amount
 * @param {number} level - Professional level
 * @returns {Object} Object with amount, commission, and earning
 */
export const calculateBreakdown = (amount, level) => {
  const commission = calculateCommission(amount, level);
  const earning = calculateProfessionalEarning(amount, level);
  
  return {
    sessionAmount: amount,
    commission,
    professionalEarning: earning,
    professionalLevel: level,
    commissionRate: getCommissionRate(level),
  };
};

/**
 * Get all commission rates as reference
 * @returns {Object} Commission rates by level
 */
export const getCommissionRates = () => {
  return { ...COMMISSION_RATES };
};

/**
 * Format currency amount
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: NGN)
 * @returns {string} Formatted amount
 */
export const formatCurrency = (amount, currency = 'NGN') => {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  
  return formatter.format(amount);
};

/**
 * Get professional level description
 * @param {number} level - Professional level
 * @returns {string} Level description with rate
 */
export const getLevelDescription = (level) => {
  const rate = getCommissionRate(level);
  const percent = Math.round((1 - rate) * 100);
  return `Level ${level} - ${percent}% earning rate (${Math.round(rate * 100)}% commission)`;
};

export default {
  getCommissionRate,
  calculateCommission,
  calculateProfessionalEarning,
  calculateBreakdown,
  getCommissionRates,
  formatCurrency,
  getLevelDescription,
};
