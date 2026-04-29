const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { upload } = require('../middleware/upload');
const { objectId } = require('../validators/commonValidators');
const {
  validateStudentRegister,
  validateCreateActivity,
  validateUpdateActivity,
  validateAssignmentCreate,
  validateFeedbackCreate
} = require('../validators/teacherValidators');
const controller = require('../controllers/teacherController');

const router = express.Router();

router.use(verifyToken, authorizeRoles('teacher'));

router.get('/students', controller.getStudents);
router.post('/students/register', validateStudentRegister, validate, controller.registerStudent);
router.put('/students/:id', objectId('id'), validate, controller.updateStudent);
router.post(
  '/students/:id/link-parent',
  objectId('id'),
  validate,
  controller.linkParent
);

router.get('/activities', controller.getActivities);
router.post('/activities/create', validateCreateActivity, validate, controller.createActivity);
router.put('/activities/:id', validateUpdateActivity, validate, controller.updateActivity);
router.delete('/activities/:id', objectId('id'), validate, controller.deleteActivity);

router.post('/worksheets/upload', upload.single('file'), controller.uploadWorksheet);
router.post('/worksheets/generate-ai', controller.generateAiWorksheet);
router.get('/worksheets', controller.getWorksheets);
router.put('/worksheets/:id', objectId('id'), validate, controller.updateWorksheet);
router.delete('/worksheets/:id', objectId('id'), validate, controller.deleteWorksheet);

router.post('/assignments/create', validateAssignmentCreate, validate, controller.createAssignment);
router.get('/assignments', controller.getAssignments);

router.get('/progress/:studentId', objectId('studentId'), validate, controller.getProgressByStudent);
router.get('/progress-all', controller.getAllProgress);

router.get(
  '/progress/analytics/:studentId',
  objectId('studentId'),
  validate,
  controller.analyticsByStudent
);

router.post('/feedback/create', validateFeedbackCreate, validate, controller.createFeedback);
router.get('/feedback/:studentId', objectId('studentId'), validate, controller.getFeedbackByStudent);

// â”€â”€ Teacher Profile (separate from student/auth profile) â”€â”€
router.get('/profile', controller.getTeacherProfile);
router.put('/profile', controller.updateTeacherProfile);
router.post('/profile/photo', controller.updateTeacherPhoto);
router.post('/profile/change-password', controller.changeTeacherPassword);

// â”€â”€ Attendance â”€â”€
router.get('/attendance', controller.getDailyAttendance);
router.post('/attendance', controller.markAttendance);
router.get('/attendance/stats', controller.getAttendanceStats);

// Notifications
router.get('/notifications', controller.getNotifications);
router.patch('/notifications/mark-all-read', controller.markAllNotificationsRead);
router.patch('/notifications/:id/read', objectId('id'), validate, controller.markNotificationRead);

// Planner / Schedule
router.get('/planner', controller.getPlannerEvents);
router.post('/planner', controller.createPlannerEvent);
router.put('/planner/:id', objectId('id'), validate, controller.updatePlannerEvent);
router.delete('/planner/:id', objectId('id'), validate, controller.deletePlannerEvent);

// Dashboard Analytics
router.get('/dashboard-analytics', controller.getDashboardAnalytics);

// Parent Messages
router.post('/parent-messages/send', controller.sendParentMessage);
router.get('/parent-messages/:studentId', objectId('studentId'), validate, controller.getParentMessages);

// Progress & Rewards Tracking
router.get('/rewards/:studentId', objectId('studentId'), validate, controller.getStudentRewardsAndBadges);

// Announcements
router.post('/announcements', controller.createAnnouncement);
router.get('/announcements', controller.getAnnouncements);
router.delete('/announcements/:id', objectId('id'), validate, controller.deleteAnnouncement);

// Performance & Analytics
router.get('/performance-analytics', controller.getPerformanceAnalytics);
router.post('/announce-top-performers', controller.announceTopPerformers);

// Cognitive Map
router.get('/cognitive-map', controller.getCognitiveMap);

// Generative Reporting (Timebound Aggregations)
router.get('/reports/generate', controller.generateTimeboundReport);
router.get('/reports/monthly-summary', controller.getMonthlySummary);

// AI Recommendations
router.get('/ai-recommendations', controller.getAIRecommendations);

module.exports = router;

