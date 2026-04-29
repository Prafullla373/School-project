const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

router.get('/platform-stats', publicController.getPlatformStats);
router.get('/featured-activities', publicController.getFeaturedActivities);

module.exports = router;
