import { api } from './apiClient';

export async function getDashboard() {
  const res = await api.get('/student/dashboard');
  return res.data;
}

export async function getGamification() {
  const res = await api.get('/student/gamification/my');
  return res.data;
}

export async function getMyProgress() {
  const res = await api.get('/student/progress/my');
  return res.data;
}

export async function getMyBadges() {
  const res = await api.get('/student/badges/my');
  return res.data;
}

export async function getAssignedActivities() {
  const res = await api.get('/student/activities/assigned');
  return res.data;
}

export async function getAssignedWorksheets() {
  const res = await api.get('/student/worksheets/assigned');
  return res.data;
}

export async function getWorksheetLibrary() {
  const res = await api.get('/student/worksheets/library');
  return res.data;
}

export async function submitWorksheet(id, data) {
  const res = await api.post(`/student/worksheets/${id}/submit`, data);
  return res.data;
}

export async function startActivity(id) {
  const res = await api.post(`/student/activities/${id}/start`);
  return res.data;
}

export async function completeActivity(id, data) {
  const res = await api.post(`/student/activities/${id}/complete`, data);
  return res.data;
}

export async function getMyFeedback() {
  const res = await api.get('/student/feedback/my');
  return res.data;
}

export async function logMood(mood) {
  const res = await api.post('/student/mood', { mood });
  return res.data;
}

export async function getStreakCalendar() {
  const res = await api.get('/student/dashboard/streak-calendar');
  return res.data;
}

export async function getTodayMood() {
  const res = await api.get('/student/mood/today');
  return res.data;
}

export async function getInProgressActivities() {
  const res = await api.get('/student/activities/in-progress');
  return res.data;
}

export async function markNotificationRead(id) {
  const res = await api.patch(`/student/notifications/${id}/read`);
  return res.data;
}

export async function getRecommendedActivities() {
  const res = await api.get('/student/activities/recommended');
  return res.data;
}

export async function getStudentAnnouncements() {
  const res = await api.get('/student/announcements');
  return res.data;
}
