import { api } from './apiClient';

export const getDashboardStats     = () => api.get('/student/dashboard/stats').then(r => r.data);
export const getWeeklyStars        = () => api.get('/student/dashboard/weekly-stars').then(r => r.data);
export const getAccuracyTrend      = () => api.get('/student/dashboard/accuracy-trend').then(r => r.data);
export const getSkillMap           = () => api.get('/student/dashboard/skill-map').then(r => r.data);
export const getActivityTypes      = () => api.get('/student/dashboard/activity-types').then(r => r.data);
export const getHeatmap            = () => api.get('/student/dashboard/heatmap').then(r => r.data);
export const getStreakCalendar     = () => api.get('/student/dashboard/streak-calendar').then(r => r.data);
export const getLearningTime       = () => api.get('/student/dashboard/learning-time').then(r => r.data);
export const getMissions           = () => api.get('/student/dashboard/missions').then(r => r.data);
export const getRecentBadges       = () => api.get('/student/badges/my').then(r => r.data);
export const completeMission       = (id, data) => api.post(`/student/activities/${id}/complete`, data).then(r => r.data);
export const getStudentNotifications = (context) => api.get('/student/notifications', { params: context ? { context } : undefined }).then(r => r.data);
export const markNotificationRead  = (id) => api.patch(`/student/notifications/${id}/read`).then(r => r.data);
