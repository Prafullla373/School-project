const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { body, param } = require('express-validator');
const controller = require('../controllers/studentController');

const router = express.Router();

router.use(verifyToken, authorizeRoles('student'));

router.get('/dashboard', controller.dashboard);
router.get('/dashboard/stats', controller.dashboardStats);
router.get('/dashboard/weekly-stars', controller.weeklyStars);
router.get('/dashboard/accuracy-trend', controller.accuracyTrend);
router.get('/dashboard/skill-map', controller.skillMap);
router.get('/dashboard/activity-types', controller.activityTypes);
router.get('/dashboard/heatmap', controller.heatmap);
router.get('/dashboard/streak-calendar', controller.streakCalendar);
router.get('/dashboard/learning-time', controller.learningTime);
router.get('/dashboard/missions', controller.dashboardMissions);

router.get('/activities/assigned', controller.assignedActivities);
router.get('/activities/recommended', controller.recommendedActivities);

router.post('/activities/:id/start', [param('id').isMongoId()], validate, controller.startActivity);
router.post(
  '/activities/:id/complete',
  [
    param('id').isMongoId(),
    body('accuracy').isFloat({ min: 0, max: 100 }).toFloat(),
    body('timeTaken').isInt({ min: 0, max: 86400 }).toInt(),
    body('completionRate').isFloat({ min: 0, max: 100 }).toFloat(),
    body('difficultyLevel').isIn(['easy', 'beginner', 'medium', 'advanced']),
    body('cognitiveSkillPracticed').isString().trim().isLength({ min: 1, max: 80 })
  ],
  validate,
  controller.completeActivity
);

router.get('/worksheets/assigned', controller.assignedWorksheets);
router.get('/worksheets/library', controller.getWorksheetLibrary);
router.post(
  '/worksheets/:id/submit',
  [
    param('id').isMongoId(),
    body('accuracy').isFloat({ min: 0, max: 100 }).toFloat(),
    body('timeTaken').isInt({ min: 0, max: 86400 }).toInt(),
    body('completionRate').isFloat({ min: 0, max: 100 }).toFloat(),
    body('difficultyLevel').isIn(['easy', 'beginner', 'medium', 'advanced']),
    body('cognitiveSkillPracticed').isString().trim().isLength({ min: 1, max: 80 })
  ],
  validate,
  controller.submitWorksheet
);

router.get('/progress/my', controller.myProgress);
router.get('/gamification/my', controller.myGamification);
router.get('/badges/my', controller.myBadges);


router.post(
  '/activities/:id/save-progress',
  [
    param('id').isMongoId(),
    body('accuracy').isFloat({ min: 0, max: 100 }).toFloat(),
    body('timeTaken').isInt({ min: 0, max: 86400 }).toInt(),
    body('completionRate').isFloat({ min: 0, max: 100 }).toFloat(),
    body('difficultyLevel').isIn(['easy', 'beginner', 'medium', 'advanced']),
    body('cognitiveSkillPracticed').isString().trim().isLength({ min: 1, max: 80 })
  ],
  validate,
  controller.saveProgress
);

// Mood check-in
router.post('/mood', [body('mood').isIn(['sad', 'meh', 'okay', 'good', 'happy'])], validate, controller.logMood);
router.get('/mood/today', controller.getTodayMood);

// In-progress activities
router.get('/activities/in-progress', controller.getInProgressActivities);

// Notifications
router.get('/notifications', controller.getNotifications);
router.patch('/notifications/:id/read', [param('id').isMongoId()], validate, controller.markNotificationRead);
router.patch('/notifications/:id/dismiss-banner', [param('id').isMongoId()], validate, controller.dismissBanner);

// Announcements
router.get('/announcements', controller.getStudentAnnouncements);

module.exports = router;


