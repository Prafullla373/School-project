const Student = require('../models/Student');

/**
 * Enforces parent/teacher ownership rules for student-scoped resources.
 *
 * Usage:
 * - Place AFTER verifyToken and authorizeRoles(...)
 * - Expects student id in req.params.studentId OR req.params.id OR req.query.studentId
 *
 * Rules:
 * - parent: student.parentId === req.user._id
 * - teacher: student.assignedTeacher === req.user._id
 * - admin/student: passes through (admin has full access; student ownership is handled per-route later)
 */
module.exports = async function verifyOwnership(req, _res, next) {
  try {
    const { user } = req;
    if (!user) {
      const err = new Error('Unauthorized');
      err.statusCode = 401;
      throw err;
    }

    if (user.role === 'admin') return next();

    const studentId =
      req.params.studentId || req.params.id || req.query.studentId || req.body.studentId;
    if (!studentId) {
      const err = new Error('Missing student identifier for ownership check');
      err.statusCode = 400;
      throw err;
    }

    const student = await Student.findById(studentId).select('parentId assignedTeacher userId').lean();
    if (!student) {
      const err = new Error('Student not found');
      err.statusCode = 404;
      throw err;
    }

    if (user.role === 'parent') {
      if (String(student.parentId) !== String(user._id)) {
        const err = new Error('Forbidden');
        err.statusCode = 403;
        throw err;
      }
      return next();
    }

    if (user.role === 'teacher') {
      if (String(student.assignedTeacher) !== String(user._id)) {
        const err = new Error('Forbidden');
        err.statusCode = 403;
        throw err;
      }
      return next();
    }

    return next();
  } catch (e) {
    return next(e);
  }
};

