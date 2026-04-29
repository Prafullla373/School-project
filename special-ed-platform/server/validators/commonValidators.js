const { body, param, query } = require('express-validator');

const objectId = (field) =>
  param(field).isMongoId().withMessage(`${field} must be a valid id`);

const optionalObjectIdBody = (field) =>
  body(field).optional({ nullable: true }).isMongoId().withMessage(`${field} must be a valid id`);

const paginate = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
];

module.exports = { objectId, optionalObjectIdBody, paginate };

