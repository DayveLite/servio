export const registerNotificationHandlers = (socket) => {
  if (!socket?.on) {
    return;
  }

  socket.on('notifications:subscribe', () => {
    socket.emit?.('notifications:subscribed', { ok: true });
  });
};

export default {
  registerNotificationHandlers,
};
