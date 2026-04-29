const { body, oneOf } = require('express-validator');

const passwordRule =
  /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/; // 8+, 1 upper, 1 number

const validateRegister = [
  // name or firstName+lastName (at least one must be present)
  body('role').isIn(['admin', 'teacher', 'student', 'parent']),
  body('password')
    .isString()
    .matches(passwordRule)
    .withMessage('Password must be 8+ chars, include 1 uppercase and 1 number'),
  // email: optional for student & parent, required for teacher & admin (handled in controller)
  body('email').optional({ values: 'falsy' }).isEmail().normalizeEmail(),
  body('mobile').optional({ values: 'falsy' }).isString().trim(),
  body('gender').optional({ values: 'falsy' }).isString().trim(),
  body('dob').optional({ values: 'falsy' }).isString().trim()
];

const validateLogin = [
  body('password').isString().isLength({ min: 1 }),
  // Accept either old {email} format or new {identifier, identifierType} format
  body('identifier').optional({ values: 'falsy' }).isString().trim(),
  body('identifierType').optional({ values: 'falsy' }).isIn(['email', 'mobile']),
  body('email').optional({ values: 'falsy' }).isEmail().normalizeEmail()
];

module.exports = { validateRegister, validateLogin };
