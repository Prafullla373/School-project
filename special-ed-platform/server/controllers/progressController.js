const Progress = require('../models/Progress');
const Student = require('../models/Student');
const Activity = require('../models/Activity');
const Worksheet = require('../models/Worksheet');
const Notification = require('../models/Notification');
const User = require('../models/User');
const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { starsForAccuracy, levelForStars, levelMetaForStars, calculateStreak } = require('../utils/gamification');
const { checkAndAwardBadges } = require('../utils/badgeAutomator');

async function assertStudentAccess(req, studentId) {
  const student = await Student.findById(studentId).lean();
  if (!student) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }

  if (req.user.role === 'admin') return student;

  if (req.user.role === 'student') {
    if (String(student.userId) !== String(req.user._id)) {
      const err = new Error('Forbidden');
      err.statusCode = 403;
      throw err;
    }
    return student;
  }

  if (req.user.role === 'parent') {
    if (String(student.parentId) !== String(req.user._id)) {
      const err = new Error('Forbidden');
      err.statusCode = 403;
      throw err;
    }
    return student;
  }

  if (req.user.role === 'teacher') {
    if (String(student.assignedTeacher) !== String(req.user._id)) {
      const err = new Error('Forbidden');
      err.statusCode = 403;
      throw err;
    }
    return student;
  }

  const err = new Error('Forbidden');
  err.statusCode = 403;
  throw err;
}

const track = asyncHandler(async (req, res) => {
  const {
    studentId,
    activityId = null,
    worksheetId = null,
    attemptNumber = 1,
    accuracy,
    timeTaken,
    completionRate,
    cognitiveSkillPracticed,
    sessionDate
  } = req.body;

  // Normalize difficultyLevel
  let difficultyLevel = req.body.difficultyLevel;
  if (difficultyLevel === 'easy') difficultyLevel = 'beginner';

  const studentLean = await assertStudentAccess(req, studentId);

  if (activityId) {
    const act = await Activity.findById(activityId).lean();
    if (!act) {
      const err = new Error('Activity not found');
      err.statusCode = 404;
      throw err;
    }
  }
  if (worksheetId) {
    const ws = await Worksheet.findById(worksheetId).lean();
    if (!ws) {
      const err = new Error('Worksheet not found');
      err.statusCode = 404;
      throw err;
    }
  }

  const starsEarned = starsForAccuracy(Number(accuracy));

  const progress = await Progress.create({
    studentId,
    activityId,
    worksheetId,
    attemptNumber,
    accuracy,
    timeTaken,
    completionRate,
    starsEarned,
    difficultyLevel,
    cognitiveSkillPracticed,
    sessionDate: sessionDate ? new Date(sessionDate) : new Date(),
    teacherReviewed: completionRate >= 100
  });

  // Update student totals using full Mongoose document
  const student = await Student.findById(studentId);
  const previousLevel = student.currentLevel || 1;
  student.totalStars = (student.totalStars || 0) + starsEarned;

  // Calculate streak changes
  calculateStreak(student);
  
  const nextLevel = levelForStars(student.totalStars);
  const nextMeta = levelMetaForStars(student.totalStars);
  student.currentLevel = nextLevel;
  student.levelName = nextMeta.name;
  await student.save();

  const leveledUp = nextLevel > previousLevel;

  // Check & award badges
  await checkAndAwardBadges(studentId);

  // Resolve student name for notifications
  const studentUser = await User.findById(student.userId).select('name').lean();
  const studentName = studentUser?.name || 'A student';

  // Notify parent on completion
  if (student.parentId && completionRate >= 100) {
    await Notification.create({
      userId: student.parentId,
      title: 'Your Child Completed an Activity! 🎉',
      message: `${studentName} completed an activity with ${accuracy}% accuracy and earned ${starsEarned} ⭐!`,
      type: 'achievement'
    });
  }

  // Notify on level-up
  if (leveledUp) {
    const levelNotifs = [
      { userId: student.userId, title: 'Level Up! 🚀', message: `You reached Level ${nextLevel} — ${nextMeta.name} ${nextMeta.emoji}!`, type: 'level_up' }
    ];
    if (student.assignedTeacher) levelNotifs.push({ userId: student.assignedTeacher, title: 'Student Leveled Up! 🚀', message: `${studentName} reached Level ${nextLevel} — ${nextMeta.name}!`, type: 'level_up' });
    if (student.parentId) levelNotifs.push({ userId: student.parentId, title: 'Your Child Leveled Up! 🚀', message: `${studentName} reached Level ${nextLevel} — ${nextMeta.name} ${nextMeta.emoji}!`, type: 'level_up' });
    await Notification.insertMany(levelNotifs);
  }

  return sendSuccess(res, {
    progress, starsEarned, nextLevel,
    totalStars: student.totalStars,
    levelName: nextMeta.name,
    levelEmoji: nextMeta.emoji,
    previousLevel,
    leveledUp,
    streakDays: student.streakDays,
    bestStreak: student.bestStreak,
  }, 'Progress tracked', 201);
});

const getStudentAll = asyncHandler(async (req, res) => {
  const studentId = req.params.id;
  await assertStudentAccess(req, studentId);
  const progress = await Progress.find({ studentId }).sort({ sessionDate: -1 }).limit(500).lean();
  return sendSuccess(res, { progress }, 'OK');
});

const getStudentWeekly = asyncHandler(async (req, res) => {
  const studentId = req.params.id;
  await assertStudentAccess(req, studentId);
  const from = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const progress = await Progress.find({ studentId, sessionDate: { $gte: from } })
    .sort({ sessionDate: -1 })
    .lean();
  return sendSuccess(res, { progress }, 'OK');
});

const getStudentMonthly = asyncHandler(async (req, res) => {
  const studentId = req.params.id;
  await assertStudentAccess(req, studentId);
  const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const progress = await Progress.find({ studentId, sessionDate: { $gte: from } })
    .sort({ sessionDate: -1 })
    .lean();
  return sendSuccess(res, { progress }, 'OK');
});

const cognitiveMap = asyncHandler(async (req, res) => {
  const studentId = req.params.id;
  await assertStudentAccess(req, studentId);

  const agg = await Progress.aggregate([
    { $match: { studentId: mongoose.Types.ObjectId.createFromHexString(studentId) } },
    {
      $group: {
        _id: '$cognitiveSkillPracticed',
        avgAccuracy: { $avg: '$accuracy' },
        sessions: { $sum: 1 }
      }
    },
    { $sort: { sessions: -1 } }
  ]);

  return sendSuccess(res, { cognitiveMap: agg }, 'OK');
});

module.exports = { track, getStudentAll, getStudentWeekly, getStudentMonthly, cognitiveMap };

