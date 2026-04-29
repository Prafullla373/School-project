const { body, param, query } = require('express-validator');
const { ROLES, AGE_GROUPS, DIFFICULTY_LEVELS } = require('../utils/constants');

const validateCreateUser = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }),
  body('email').isEmail().normalizeEmail(),
  body('password')
    .isString()
    .matches(/^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/)
    .withMessage('Password must be 8+ chars, include 1 uppercase and 1 number'),
  body('role').isIn(Object.values(ROLES))
];

const validateUpdateUser = [
  param('id').isMongoId(),
  body('name').optional().isString().trim().isLength({ min: 2, max: 80 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('password')
    .optional()
    .isString()
    .matches(/^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/),
  body('role').optional().isIn(Object.values(ROLES)),
  body('isActive').optional().isBoolean().toBoolean()
];

const validateApproveActivity = [
  param('id').isMongoId(),
  body('isApproved').optional().isBoolean().toBoolean()
];

const validateReportsGenerate = [
  body('reportType').isIn(['student', 'class', 'school', 'monthly', 'cognitive']),
  body('dateRange.from').isISO8601().toDate(),
  body('dateRange.to').isISO8601().toDate(),
  body('studentId').optional({ nullable: true }).isMongoId()
];

const listUsersQuery = [
  query('role').optional().isIn(Object.values(ROLES)),
  query('isActive').optional().isBoolean().toBoolean(),
  query('q').optional().isString().trim().isLength({ max: 120 })
];

const listCatalogEnums = [
  () => true
];

module.exports = {
  validateCreateUser,
  validateUpdateUser,
  validateApproveActivity,
  validateReportsGenerate,
  listUsersQuery,
  listCatalogEnums,
  AGE_GROUPS,
  DIFFICULTY_LEVELS
};

