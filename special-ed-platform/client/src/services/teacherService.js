import { api } from './apiClient';

export async function getStudents() {
  const res = await api.get('/teacher/students');
  return res.data;
}

export async function updateStudent(id, data) {
  const res = await api.put(`/teacher/students/${id}`, data);
  return res.data;
}

export async function getDailyAttendance(dateStr) {
  const res = await api.get(`/teacher/attendance?date=${dateStr}`);
  return res.data;
}

export async function markAttendance(payload) {
  const res = await api.post('/teacher/attendance', payload);
  return res.data;
}

export async function getAttendanceStats() {
  const res = await api.get('/teacher/attendance/stats');
  return res.data;
}

export async function getAssignments() {
  const res = await api.get('/teacher/assignments');
  return res.data;
}

export async function createAssignment(payload) {
  const res = await api.post('/teacher/assignments/create', payload);
  return res.data;
}

export async function getActivities() {
  const res = await api.get('/teacher/activities');
  return res.data;
}

export async function createActivity(payload) {
  const res = await api.post('/teacher/activities/create', payload);
  return res.data;
}

export async function getWorksheets() {
  const res = await api.get('/teacher/worksheets');
  return res.data;
}

export async function uploadWorksheet(formData) {
  const res = await api.post('/teacher/worksheets/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function deleteWorksheet(id) {
  const res = await api.delete(`/teacher/worksheets/${id}`);
  return res.data;
}

export async function updateWorksheet(id, data) {
  const res = await api.put(`/teacher/worksheets/${id}`, data);
  return res.data;
}

export async function getStudentProgress(studentId) {
  const res = await api.get(`/teacher/progress/${studentId}`);
  return res.data;
}

export async function createFeedback(data) {
  const res = await api.post('/teacher/feedback/create', data);
  return res.data;
}

export async function getStudentFeedback(studentId) {
  const res = await api.get(`/teacher/feedback/${studentId}`);
  return res.data;
}

// ── Teacher Profile (separate from student profile) ──
export async function getTeacherProfile() {
  const res = await api.get('/teacher/profile');
  return res.data;
}

export async function updateTeacherProfile(data) {
  const res = await api.put('/teacher/profile', data);
  return res.data;
}

export async function updateTeacherPhoto(photo) {
  const res = await api.post('/teacher/profile/photo', { photo });
  return res.data;
}

export async function changeTeacherPassword(oldPassword, newPassword) {
  const res = await api.post('/teacher/profile/change-password', { oldPassword, newPassword });
  return res.data;
}

export async function getTeacherNotifications() {
  const res = await api.get('/teacher/notifications');
  return res.data;
}

export async function markTeacherNotificationRead(id) {
  const res = await api.patch(`/teacher/notifications/${id}/read`);
  return res.data;
}

// ── Planner / Schedule ──
export async function getPlannerEvents() {
  const res = await api.get('/teacher/planner');
  return res.data;
}

export async function createPlannerEvent(data) {
  const res = await api.post('/teacher/planner', data);
  return res.data;
}

export async function updatePlannerEvent(id, data) {
  const res = await api.put(`/teacher/planner/${id}`, data);
  return res.data;
}

export async function deletePlannerEvent(id) {
  const res = await api.delete(`/teacher/planner/${id}`);
  return res.data;
}

// ── Dashboard Analytics ──
export async function getDashboardAnalytics() {
  const res = await api.get('/teacher/dashboard-analytics');
  return res.data;
}

export async function getAllProgress() {
  const res = await api.get('/teacher/progress-all');
  return res.data;
}

export async function getProgressByStudent(studentId) {
  const res = await api.get(`/teacher/progress/${studentId}`);
  return res.data;
}

export async function getFeedbackByStudent(studentId) {
  const res = await api.get(`/teacher/feedback/${studentId}`);
  return res.data;
}

// ── Parent Messages ──
export async function sendParentMessage(data) {
  const res = await api.post('/teacher/parent-messages/send', data);
  return res.data;
}

export async function getParentMessages(studentId) {
  const res = await api.get(`/teacher/parent-messages/${studentId}`);
  return res.data;
}

// ── Rewards & Progress Tracking ──
export async function getStudentRewardsAndBadges(studentId) {
  const res = await api.get(`/teacher/rewards/${studentId}`);
  return res.data;
}

// ── Announcements ──
export async function createAnnouncement(data) {
  const res = await api.post('/teacher/announcements', data);
  return res.data;
}

export async function getAnnouncements() {
  const res = await api.get('/teacher/announcements');
  return res.data;
}

export async function deleteAnnouncement(id) {
  const res = await api.delete(`/teacher/announcements/${id}`);
  return res.data;
}

// ── Notifications ──
export async function getNotifications() {
  const res = await api.get('/teacher/notifications');
  return res.data;
}

export async function markNotificationRead(id) {
  const res = await api.patch(`/teacher/notifications/${id}/read`);
  return res.data;
}

export async function markAllNotificationsRead() {
  const res = await api.patch('/teacher/notifications/mark-all-read');
  return res.data;
}

// ── Performance & Analytics ──
export async function getPerformanceAnalytics() {
  const res = await api.get('/teacher/performance-analytics');
  return res.data;
}

export async function announceTopPerformers(studentIds) {
  const res = await api.post('/teacher/announce-top-performers', { studentIds });
  return res.data;
}

// ── Cognitive Map ──
export async function getCognitiveMap() {
  const res = await api.get('/teacher/cognitive-map');
  return res.data;
}

// ── AI Recommendations ──
export async function getAIRecommendations() {
  const res = await api.get('/teacher/ai-recommendations');
  return res.data;
}

// ── Worksheets ──
export async function generateAiWorksheet(data) {
  const res = await api.post('/teacher/worksheets/generate-ai', data);
  return res.data;
}

// ── Reports ──
export async function generateTimeboundReport(timeframe = 'monthly') {
  const res = await api.get(`/teacher/reports/generate?timeframe=${timeframe}`);
  return res.data;
}

export async function getMonthlySummary(month, year) {
  const res = await api.get(`/teacher/reports/monthly-summary?month=${month}&year=${year}`);
  return res.data;
}
