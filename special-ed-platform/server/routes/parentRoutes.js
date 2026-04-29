const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const controller = require('../controllers/parentController');

const router = express.Router();

router.use(verifyToken, authorizeRoles('parent'));

router.get('/child/profile', controller.childProfile);
router.get('/child/progress', controller.childProgress);
router.get('/child/activities', controller.childActivities);
router.get('/child/feedback', controller.childFeedback);
router.get('/child/badges', controller.childBadges);
router.get('/child/reports', controller.childReports);
router.get('/child/dashboard-stats', controller.childDashboardStats);
router.get('/messages', controller.getMessages);
router.post('/messages/reply', controller.sendMessageToTeacher);
router.get('/announcements', controller.getParentAnnouncements);

router.get('/notifications', controller.getNotifications);
router.patch('/notifications/:id/read', [param('id').isMongoId()], validate, controller.markNotificationRead);
router.patch('/notifications/:id/dismiss-banner', [param('id').isMongoId()], validate, controller.dismissBanner);

module.exports = router;

