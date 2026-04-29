import { api } from './apiClient';

export async function getChildProfile() {
  const res = await api.get('/parent/child/profile');
  return res.data;
}

export async function getChildProgress() {
  const res = await api.get('/parent/child/progress');
  return res.data;
}

export async function getChildFeedback() {
  const res = await api.get('/parent/child/feedback');
  return res.data;
}

export async function getChildBadges() {
  const res = await api.get('/parent/child/badges');
  return res.data;
}

export async function getChildReports() {
  const res = await api.get('/parent/child/reports');
  return res.data;
}

export async function getParentAnnouncements() {
  const res = await api.get('/parent/announcements');
  return res.data;
}

export async function getChildDashboardStats() {
  const res = await api.get('/parent/child/dashboard-stats');
  return res.data;
}

export async function getParentMessages() {
  const res = await api.get('/parent/messages');
  return res.data;
}

export async function sendParentReply(payload) {
  const res = await api.post('/parent/messages/reply', payload);
  return res.data;
}

export async function getParentNotifications(context) {
  const res = await api.get('/parent/notifications', { params: context ? { context } : undefined });
  return res.data;
}

export async function markParentNotificationRead(id) {
  const res = await api.patch(`/parent/notifications/${id}/read`);
  return res.data;
}
