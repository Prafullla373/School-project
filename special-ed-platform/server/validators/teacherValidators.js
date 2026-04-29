const { body, param } = require('express-validator');
const { AGE_GROUPS, DIFFICULTY_LEVELS, ACTIVITY_TYPES, DIAGNOSIS_TYPES } = require('../utils/constants');

const validateStudentRegister = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }),
  body('email').isEmail().normalizeEmail(),
  body('password')
    .isString()
    .matches(/^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/)
    .withMessage('Password must be 8+ chars, include 1 uppercase and 1 number'),
  body('age').isInt({ min: 3, max: 25 }).toInt(),
  body('ageGroup').isIn(AGE_GROUPS),
  body('diagnosis').optional().isArray(),
  body('diagnosis.*').optional().isIn(DIAGNOSIS_TYPES),
  body('parentId').optional({ nullable: true }).isMongoId(),
  body('cognitiveLevel').optional().isIn(['beginner', 'developing', 'intermediate', 'advanced']),
  body('notes').optional().isString().trim().isLength({ max: 2000 })
];

const validateCreateActivity = [
  body('title').isString().trim().isLength({ min: 3, max: 120 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('type').isIn(ACTIVITY_TYPES),
  body('ageGroup').isArray({ min: 1 }),
  body('ageGroup.*').isIn(AGE_GROUPS),
  body('difficultyLevel').isIn(DIFFICULTY_LEVELS),
  body('cognitiveSkills').optional().isArray(),
  body('cognitiveSkills.*').optional().isString().trim().isLength({ min: 1, max: 80 }),
  body('instructions').isString().trim().isLength({ min: 3, max: 4000 }),
  body('thumbnailUrl').optional().isString().trim(),
  body('mediaUrl').optional().isString().trim(),
  body('interactiveConfig').optional().isObject(),
  body('tags').optional().isArray(),
  body('estimatedTime').optional().isInt({ min: 10, max: 3600 }).toInt()
];

const validateUpdateActivity = [
  param('id').isMongoId(),
  body('title').optional().isString().trim().isLength({ min: 3, max: 120 }),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('type').optional().isIn(ACTIVITY_TYPES),
  body('ageGroup').optional().isArray({ min: 1 }),
  body('ageGroup.*').optional().isIn(AGE_GROUPS),
  body('difficultyLevel').optional().isIn(DIFFICULTY_LEVELS),
  body('cognitiveSkills').optional().isArray(),
  body('cognitiveSkills.*').optional().isString().trim().isLength({ min: 1, max: 80 }),
  body('instructions').optional().isString().trim().isLength({ min: 3, max: 4000 }),
  body('thumbnailUrl').optional().isString().trim(),
  body('mediaUrl').optional().isString().trim(),
  body('interactiveConfig').optional().isObject(),
  body('tags').optional().isArray(),
  body('estimatedTime').optional().isInt({ min: 10, max: 3600 }).toInt()
];

const validateAssignmentCreate = [
  body('studentIds').isArray({ min: 1 }),
  body('studentIds.*').isMongoId(),
  body('activityIds').isArray({ min: 1 }),
  body('activityIds.*').isMongoId(),
  body('dueDate').optional({ nullable: true }).isISO8601().toDate(),
  body('priority').optional().isString().trim().isLength({ max: 20 }),
  body('notes').optional().isString().trim().isLength({ max: 1000 })
];

const validateFeedbackCreate = [
  body('studentId').isMongoId(),
  body('progressId').optional({ nullable: true, checkFalsy: true }).isMongoId(),
  body('feedbackText').isString().trim().isLength({ min: 3, max: 4000 }),
  body('improvementSuggestions').optional().isString().trim().isLength({ max: 4000 }),
  body('cognitiveRating').optional().isInt({ min: 1, max: 5 }).toInt(),
  body('behavioralNotes').optional().isString().trim().isLength({ max: 4000 })
];

module.exports = {
  validateStudentRegister,
  validateCreateActivity,
  validateUpdateActivity,
  validateAssignmentCreate,
  validateFeedbackCreate
};

