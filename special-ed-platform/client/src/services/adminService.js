import { api } from './apiClient';

/* ── Dashboard ── */
export async function getDashboardStats() {
  const res = await api.get('/admin/dashboard-stats');
  return res.data;
}

/* ── School Settings (public read is on /auth/school-settings) ── */
export async function getSchoolSettingsPublic() {
  const res = await api.get('/auth/school-settings');
  return res.data;
}

export async function getSchoolSettings() {
  const res = await api.get('/admin/school-settings');
  return res.data;
}

export async function updateSchoolSettings(data) {
  const res = await api.put('/admin/school-settings', data);
  return res.data;
}

export async function uploadSchoolLogo(logoBase64) {
  const res = await api.post('/admin/school-settings/upload-logo', { logo: logoBase64 });
  return res.data;
}

/* ── User Management ── */
export async function getUsers(filters = {}) {
  const params = new URLSearchParams();
  if (filters.role) params.set('role', filters.role);
  if (filters.q) params.set('q', filters.q);
  if (filters.isActive !== undefined) params.set('isActive', filters.isActive);
  const res = await api.get(`/admin/users?${params.toString()}`);
  return res.data;
}

export async function createUser(data) {
  const res = await api.post('/admin/users', data);
  return res.data;
}

export async function updateUser(id, data) {
  const res = await api.put(`/admin/users/${id}`, data);
  return res.data;
}

export async function deleteUser(id) {
  const res = await api.delete(`/admin/users/${id}`);
  return res.data;
}

/* ── Content Management ── */
export async function getPendingActivities() {
  const res = await api.get('/admin/activities/pending-approval');
  return res.data;
}

export async function approveActivity(id, data) {
  const res = await api.put(`/admin/activities/${id}/approve`, data);
  return res.data;
}

export async function getWorksheets() {
  const res = await api.get('/admin/content/worksheets');
  return res.data;
}

export async function deleteWorksheet(id) {
  const res = await api.delete(`/admin/content/worksheets/${id}`);
  return res.data;
}

/* ── Announcements ── */
export async function getAnnouncements() {
  const res = await api.get('/admin/announcements');
  return res.data;
}

export async function createAnnouncement(data) {
  const res = await api.post('/admin/announcements', data);
  return res.data;
}

export async function deleteAnnouncement(id) {
  const res = await api.delete(`/admin/announcements/${id}`);
  return res.data;
}

/* ── Analytics ── */
export async function getCognitiveAnalytics() {
  const res = await api.get('/admin/analytics/cognitive');
  return res.data;
}

export async function getPlatformUsage() {
  const res = await api.get('/admin/analytics/platform-usage');
  return res.data;
}

export async function generateReport(data) {
  const res = await api.post('/admin/reports/generate', data);
  return res.data;
}

export async function getReports() {
  const res = await api.get('/admin/reports');
  return res.data;
}
