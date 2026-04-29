const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const ctrl = require('../controllers/feedbackController');

const studentRouter = express.Router();
studentRouter.use(verifyToken, authorizeRoles('student'));
studentRouter.get('/feedback/summary',                          ctrl.getStudentSummary);
studentRouter.get('/feedback/my',                               ctrl.getMyFeedback);
studentRouter.get('/feedback/level-history',                    ctrl.getLevelHistory);
studentRouter.get('/feedback/:id/replies',                      ctrl.getReplies);
studentRouter.post('/feedback/:id/reply',                       ctrl.studentReply);
studentRouter.patch('/feedback/:id/read',                       ctrl.markRead);
studentRouter.patch('/feedback/:id/understood',                 ctrl.markUnderstood);
studentRouter.post('/feedback/:id/react',                       ctrl.addReaction);
studentRouter.get('/worksheet/:id/start-from-feedback',         ctrl.startPracticeFromFeedback);

const teacherRouter = express.Router();
teacherRouter.use(verifyToken, authorizeRoles('teacher'));
teacherRouter.get('/worksheets/for-feedback',                   ctrl.getWorksheetsForFeedback);
teacherRouter.get('/performance-preview',                       ctrl.getPerformancePreview);
teacherRouter.post('/feedback/create',                          ctrl.createFeedback);
teacherRouter.get('/feedback/:studentId/thread',                ctrl.getTeacherThread);
teacherRouter.get('/feedback/:id/replies',                      ctrl.getTeacherReplies);
teacherRouter.post('/feedback/:id/reply',                       ctrl.teacherReply);
teacherRouter.patch('/feedback/:id/adjust-level',               ctrl.adjustLevel);

module.exports = { studentRouter, teacherRouter };
