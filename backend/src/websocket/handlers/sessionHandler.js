export const registerSessionHandlers = (socket) => {
  if (!socket?.on) {
    return;
  }

  socket.on('session:heartbeat', () => {
    socket.emit?.('session:heartbeat:ack', { ok: true });
  });
};

export default {
  registerSessionHandlers,
};
