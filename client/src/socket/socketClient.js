import { io } from 'socket.io-client';
import { AUTH_TOKEN_KEY } from '../utils/auth';

let socket;

const getSocketBaseUrl = () => {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  return apiBase.replace(/\/api\/?$/, '');
};

export const getSocket = () => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (!token) return null;

  if (!socket) {
    socket = io(getSocketBaseUrl(), {
      autoConnect: true,
      transports: ['websocket'],
      auth: {
        token,
      },
    });
  } else if (!socket.connected) {
    socket.auth = { token };
    socket.connect();
  }

  return socket;
};

export const disconnectSocket = () => {
  if (!socket) return;
  socket.disconnect();
  socket = null;
};
