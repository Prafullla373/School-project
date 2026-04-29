const express = require('express');
const { validateRegister, validateLogin } = require('../validators/authValidators');
const validate = require('../middleware/validate');
const { verifyToken } = require('../middleware/auth');
const controller = require('../controllers/authController');

const SchoolSettings = require('../models/SchoolSettings');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const router = express.Router();

router.post('/register', validateRegister, validate, controller.register);
router.post('/login', validateLogin, validate, controller.login);
router.post('/logout', controller.logout);
router.post('/refresh-token', controller.refreshToken);
router.get('/me', verifyToken, controller.me);
router.post('/profile-photo', verifyToken, controller.uploadProfilePhoto);
router.post('/update-profile', verifyToken, controller.updateProfile);
router.post('/change-password', verifyToken, controller.changePassword);

// Public school branding (no auth required — used by login page, all dashboards)
router.get('/school-settings', asyncHandler(async (_req, res) => {
  const settings = await SchoolSettings.getSettings();
  return sendSuccess(res, { settings }, 'OK');
}));

module.exports = router;

