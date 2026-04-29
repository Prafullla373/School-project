const express = require('express');
const controller = require('../controllers/activitiesController');
const validate = require('../middleware/validate');
const { objectId } = require('../validators/commonValidators');

const router = express.Router();

router.get('/', controller.list);
router.get('/categories', controller.categories);
router.get('/by-cognitive-skill/:skill', controller.byCognitiveSkill);
router.get('/:id', objectId('id'), validate, controller.getById);

module.exports = router;

