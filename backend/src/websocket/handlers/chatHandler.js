export const registerChatHandlers = (socket) => {
  if (!socket?.on) {
    return;
  }

  socket.on('chat:ping', () => {
    socket.emit?.('chat:pong', { ok: true });
  });
};

export default {
  registerChatHandlers,
};
