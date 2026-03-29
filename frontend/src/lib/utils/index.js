export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password) => {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
};

export const getPasswordStrength = (password) => {
  const checks = validatePassword(password);
  const passedChecks = Object.values(checks).filter(Boolean).length;

  if (passedChecks <= 1) return { level: 'weak', color: 'red' };
  if (passedChecks <= 2) return { level: 'fair', color: 'orange' };
  if (passedChecks <= 3) return { level: 'good', color: 'yellow' };
  if (passedChecks <= 4) return { level: 'strong', color: 'lime' };
  return { level: 'very-strong', color: 'green' };
};

export const formatError = (error) => {
  if (error.response?.data?.error?.fields) {
    return error.response.data.error.fields;
  }
  return { general: error.response?.data?.error?.message || error.message };
};

export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};
