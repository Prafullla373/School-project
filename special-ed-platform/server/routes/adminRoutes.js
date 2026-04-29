const express = require('express');

const { verifyToken, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { objectId } = require('../validators/commonValidators');
const {
  validateCreateUser,
  validateUpdateUser,
  validateApproveActivity,
  validateReportsGenerate,
  listUsersQuery
} = require('../validators/adminValidators');
const controller = require('../controllers/adminController');

const router = express.Router();

router.use(verifyToken, authorizeRoles('admin'));

// ── Dashboard ──
router.get('/dashboard-stats', controller.dashboardStats);

// ── User Management ──
router.get('/users', listUsersQuery, validate, controller.listUsers);
router.post('/users', validateCreateUser, validate, controller.createUser);
router.put('/users/:id', validateUpdateUser, validate, controller.updateUser);
router.delete('/users/:id', objectId('id'), validate, controller.deleteUser);

// ── Activity Approval ──
router.get('/activities/pending-approval', controller.pendingActivities);
router.put('/activities/:id/approve', validateApproveActivity, validate, controller.approveActivity);

// ── Analytics ──
router.get('/analytics/cognitive', controller.analyticsCognitive);
router.get('/analytics/platform-usage', controller.analyticsPlatformUsage);

// ── Reports ──
router.post('/reports/generate', validateReportsGenerate, validate, controller.reportsGenerate);
router.get('/reports', controller.reportsList);

// ── Constants ──
router.get('/age-groups', controller.getAgeGroups);
router.get('/difficulty-levels', controller.getDifficultyLevels);

// ── School Settings ──
router.get('/school-settings', controller.getSchoolSettings);
router.put('/school-settings', controller.updateSchoolSettings);
router.post('/school-settings/upload-logo', controller.uploadSchoolLogo);

// ── Announcements (Admin-level) ──
router.get('/announcements', controller.getAnnouncements);
router.post('/announcements', controller.createAnnouncement);
router.delete('/announcements/:id', objectId('id'), validate, controller.deleteAnnouncement);

// ── Content Management ──
router.get('/content/worksheets', controller.getWorksheets);
router.delete('/content/worksheets/:id', objectId('id'), validate, controller.deleteWorksheet);

module.exports = router;
