import env from '../config/env.js';

export const runWalletUnlockJob = async () => {
  return {
    success: true,
    processed: 0,
    holdHours: env.FUNDS_HOLD_HOURS,
    message:
      'Wallet unlock job scaffold is ready. Add your booking/session completion release query when that flow is finalized.',
  };
};

export default {
  runWalletUnlockJob,
};
