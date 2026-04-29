const { validationResult } = require('express-validator');

module.exports = function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array({ onlyFirstError: true });
  const errMessage = errors.map(e => `${e.path}: ${e.msg}`).join(', ');
  const err = new Error(`Validation failed: ${errMessage}`);
  err.statusCode = 422;
  err.details = errors;
  console.error("Validation failed:", err.details); // ADD THIS TO SEE THE ERRORS IN TERMINAL
  return next(err);
};

