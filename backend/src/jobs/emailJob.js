import { sendPasswordResetEmail, sendVerificationEmail } from '../utils/email.js';

export const processEmailJob = async (job) => {
  const { type, email, payload = {} } = job;

  if (type === 'verification') {
    return sendVerificationEmail(email, payload.code);
  }

  if (type === 'password-reset') {
    return sendPasswordResetEmail(email, payload.resetLink);
  }

  return {
    success: false,
    skipped: true,
    reason: `Unsupported email job type: ${type}`,
  };
};

export const queueEmailJob = async (job) => processEmailJob(job);

export default {
  processEmailJob,
  queueEmailJob,
};
