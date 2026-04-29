const express = require('express');
const router = express.Router();
const testimonialController = require('../controllers/testimonialController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.get('/public', testimonialController.getPublicTestimonials);

router.use(verifyToken);
router.post('/', testimonialController.submitTestimonial);

router.use(authorizeRoles('admin', 'superadmin'));
router.get('/admin', testimonialController.getAllTestimonials);
router.put('/:id/approve', testimonialController.approveTestimonial);
router.delete('/:id', testimonialController.deleteTestimonial);

module.exports = router;
