import { api, setAccessToken } from './apiClient';

export async function register(payload) {
  const res = await api.post('/auth/register', payload);
  const token = res.data?.data?.accessToken;
  if (token) setAccessToken(token);
  return res.data;
}

export async function login(payload) {
  // Support both old {email,password} and new {identifier,identifierType,password} formats
  const res = await api.post('/auth/login', payload);
  const token = res.data?.data?.accessToken;
  if (token) setAccessToken(token);
  return res.data;
}

export async function logout() {
  const res = await api.post('/auth/logout');
  setAccessToken(null);
  return res.data;
}

export async function me() {
  const res = await api.get('/auth/me');
  return res.data;
}

export async function uploadProfilePhoto(photoBase64) {
  const res = await api.post('/auth/profile-photo', { photo: photoBase64 });
  return res.data;
}

export async function updateProfile(data) {
  const res = await api.post('/auth/update-profile', data);
  return res.data;
}

export async function changePassword(oldPassword, newPassword) {
  const res = await api.post('/auth/change-password', { oldPassword, newPassword });
  return res.data;
}
