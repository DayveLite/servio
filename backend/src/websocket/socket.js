import { registerChatHandlers } from './handlers/chatHandler.js';
import { registerNotificationHandlers } from './handlers/notificationHandler.js';
import { registerSessionHandlers } from './handlers/sessionHandler.js';

export const initializeSocketServer = (server) => {
  return {
    server,
    initialized: false,
    message:
      'WebSocket scaffold is in place. Add your realtime transport adapter when you are ready to enable it.',
    registerHandlers: (socket) => {
      registerChatHandlers(socket);
      registerNotificationHandlers(socket);
      registerSessionHandlers(socket);
    },
  };
};

export default {
  initializeSocketServer,
};
