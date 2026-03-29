import jwt from 'jsonwebtoken';
import env from '../../config/env.js';

export const authenticateSocket = (socket, next) => {
  try {
    const handshakeToken =
      socket?.handshake?.auth?.token ||
      socket?.handshake?.headers?.authorization?.replace(/^Bearer\s+/i, '');

    if (!handshakeToken) {
      return next?.(new Error('Socket token required'));
    }

    socket.user = jwt.verify(handshakeToken, env.ACCESS_TOKEN_SECRET);
    return next?.();
  } catch (error) {
    return next?.(new Error('Invalid socket token'));
  }
};

export default {
  authenticateSocket,
};
