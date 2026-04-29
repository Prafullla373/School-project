const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { objectId } = require('../validators/commonValidators');
const { body } = require('express-validator');
const controller = require('../controllers/progressController');

const router = express.Router();

router.use(verifyToken, authorizeRoles('admin', 'teacher', 'student', 'parent'));

router.post(
  '/track',
  [
    body('studentId').isMongoId(),
    body('activityId').optional({ nullable: true }).isMongoId(),
    body('worksheetId').optional({ nullable: true }).isMongoId(),
    body('attemptNumber').optional().isInt({ min: 1, max: 100 }).toInt(),
    body('accuracy').isFloat({ min: 0, max: 100 }).toFloat(),
    body('timeTaken').isInt({ min: 0, max: 86400 }).toInt(),
    body('completionRate').isFloat({ min: 0, max: 100 }).toFloat(),
    body('difficultyLevel').isIn(['easy', 'medium', 'advanced']),
    body('cognitiveSkillPracticed').isString().trim().isLength({ min: 1, max: 80 }),
    body('sessionDate').optional().isISO8601()
  ],
  validate,
  controller.track
);

router.get('/student/:id', objectId('id'), validate, controller.getStudentAll);
router.get('/student/:id/weekly', objectId('id'), validate, controller.getStudentWeekly);
router.get('/student/:id/monthly', objectId('id'), validate, controller.getStudentMonthly);
router.get('/student/:id/cognitive-map', objectId('id'), validate, controller.cognitiveMap);

module.exports = router;

