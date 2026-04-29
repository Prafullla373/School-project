import { io } from 'socket.io-client';
import { getAccessToken, onAccessTokenChange } from './apiClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

let socket = null;

function ensureSocket() {
  if (socket) return socket;
  socket = io(API_BASE_URL, {
    autoConnect: false,
    withCredentials: true,
    transports: ['websocket', 'polling']
  });
  return socket;
}

export function connectNotificationSocket() {
  const token = getAccessToken();
  if (!token) {
    disconnectNotificationSocket();
    return null;
  }
  const client = ensureSocket();
  client.auth = { token: `Bearer ${token}` };
  if (!client.connected) client.connect();
  return client;
}

export function disconnectNotificationSocket() {
  if (!socket) return;
  socket.disconnect();
}

export function onNewNotification(handler) {
  const client = ensureSocket();
  client.on('notification:new', handler);

  connectNotificationSocket();
  const unsubToken = onAccessTokenChange(() => {
    connectNotificationSocket();
  });

  return () => {
    client.off('notification:new', handler);
    unsubToken();
  };
}

export function onProgressUpdated(handler) {
  const client = ensureSocket();
  client.on('progress:updated', handler);

  connectNotificationSocket();
  const unsubToken = onAccessTokenChange(() => {
    connectNotificationSocket();
  });

  return () => {
    client.off('progress:updated', handler);
    unsubToken();
  };
}
