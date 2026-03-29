const getBaseSocketUrl = () => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  if (apiUrl.startsWith('https://')) {
    return apiUrl.replace('https://', 'wss://');
  }

  if (apiUrl.startsWith('http://')) {
    return apiUrl.replace('http://', 'ws://');
  }

  return apiUrl;
};

export const buildSocketUrl = (path = '/ws', token) => {
  const url = new URL(path, `${getBaseSocketUrl()}/`);

  if (token) {
    url.searchParams.set('token', token);
  }

  return url.toString();
};

export const connectSocket = ({ path = '/ws', token, protocols } = {}) => {
  if (typeof window === 'undefined' || typeof window.WebSocket === 'undefined') {
    return null;
  }

  return new window.WebSocket(buildSocketUrl(path, token), protocols);
};

export default {
  buildSocketUrl,
  connectSocket,
};
