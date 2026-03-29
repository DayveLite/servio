/**
 * Commission Utilities (Frontend)
 * Mirrors backend commission calculations for real-time UI updates
 */

// Commission rates by level
const COMMISSION_RATES = {
  LEVEL_1: 0.25, // 25% commission, 75% to professional
  LEVEL_2: 0.22, // 22% commission, 78% to professional
  LEVEL_3: 0.2, // 20% commission, 80% to professional
  LEVEL_4: 0.18, // 18% commission, 82% to professional
  LEVEL_5: 0.15, // 15% commission, 85% to professional
};

const LEVEL_NAMES = {
  LEVEL_1: 'Beginner',
  LEVEL_2: 'Intermediate',
  LEVEL_3: 'Professional',
  LEVEL_4: 'Expert',
  LEVEL_5: 'Master',
};

const LEVEL_RANGES = {
  LEVEL_1: { min: 0, max: 50, sessions: '0-50' },
  LEVEL_2: { min: 50, max: 150, sessions: '51-150' },
  LEVEL_3: { min: 150, max: 300, sessions: '151-300' },
  LEVEL_4: { min: 300, max: 500, sessions: '301-500' },
  LEVEL_5: { min: 500, max: Infinity, sessions: '500+' },
};

/**
 * Get commission rate for a level
 */
export const getCommissionRate = (level) => {
  return COMMISSION_RATES[level] || COMMISSION_RATES.LEVEL_1;
};

/**
 * Get level name
 */
export const getLevelName = (level) => {
  return LEVEL_NAMES[level] || 'Beginner';
};

/**
 * Get level description
 */
export const getLevelDescription = (level) => {
  const range = LEVEL_RANGES[level];
  return `${LEVEL_NAMES[level]} - ${range.sessions} sessions`;
};

/**
 * Calculate commission amount
 */
export const calculateCommission = (amount, level) => {
  const rate = getCommissionRate(level);
  return Math.round(amount * rate);
};

/**
 * Calculate professional earning
 */
export const calculateProfessionalEarning = (amount, level) => {
  const commission = calculateCommission(amount, level);
  return amount - commission;
};

/**
 * Get commission breakdown
 */
export const getCommissionBreakdown = (amount, level) => {
  const commission = calculateCommission(amount, level);
  const professional = calculateProfessionalEarning(amount, level);
  const rate = getCommissionRate(level);

  return {
    bookingAmount: amount,
    commission,
    professionalEarning: professional,
    commissionRate: `${(rate * 100).toFixed(0)}%`,
    professionalRate: `${(100 - rate * 100).toFixed(0)}%`,
  };
};

/**
 * Get all commission rates as array
 */
export const getAllCommissionRates = () => {
  return Object.keys(COMMISSION_RATES).map((level) => ({
    level,
    name: LEVEL_NAMES[level],
    rate: getCommissionRate(level),
    description: LEVEL_RANGES[level].sessions,
  }));
};

export default {
  getCommissionRate,
  getLevelName,
  getLevelDescription,
  calculateCommission,
  calculateProfessionalEarning,
  getCommissionBreakdown,
  getAllCommissionRates,
};
