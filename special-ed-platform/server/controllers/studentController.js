const Student = require('../models/Student');
const Feedback = require('../models/Feedback');
const ActivityAssignment = require('../models/ActivityAssignment');
const Activity = require('../models/Activity');
const Worksheet = require('../models/Worksheet');
const Progress = require('../models/Progress');
const StudentBadge = require('../models/StudentBadge');
const Badge = require('../models/Badge');
const MoodLog = require('../models/MoodLog');
const Notification = require('../models/Notification');
const Announcement = require('../models/Announcement');
const User = require('../models/User');

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { starsForAccuracy, levelMeta, calculateStreak, levelForStars, levelMetaForStars } = require('../utils/gamification');
const recommendationEngine = require('../services/recommendationEngine');
const { checkAndAwardBadges } = require('../utils/badgeAutomator');
const { emitProgressUpdateToUser } = require('../realtime/socketServer');

/* Full Mongoose document — supports .save() for write operations */
async function getMyStudent(req) {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) {
    const err = new Error('Student profile not found');
    err.statusCode = 404;
    throw err;
  }
  return student;
}

/* Lean read-only copy — lighter for read-only endpoints */
async function getMyStudentLean(req) {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  if (!student) {
    const err = new Error('Student profile not found');
    err.statusCode = 404;
    throw err;
  }
  return student;
}

const dashboard = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const assignedCount = await ActivityAssignment.countDocuments({
    studentId: student._id,
    isCompleted: false
  });
  return sendSuccess(
    res,
    {
      student,
      level: levelMeta(student.currentLevel || 1),
      assignedRemaining: assignedCount
    },
    'OK'
  );
});

const assignedActivities = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const assignments = await ActivityAssignment.find({ studentId: student._id })
    .sort({ isCompleted: 1, dueDate: 1, assignedAt: -1 })
    .populate({ path: 'activityId', select: 'title type difficultyLevel ageGroup instructions thumbnailUrl estimatedTime cognitiveSkill' })
    .populate({ path: 'worksheetId', select: 'title category difficultyLevel ageGroup description fileUrl thumbnailUrl' })
    .lean();
  return sendSuccess(res, { assignments }, 'OK');
});

const recommendedActivities = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);

  const recent = await Progress.find({ studentId: student._id, activityId: { $ne: null } })
    .sort({ sessionDate: -1 })
    .limit(25)
    .lean();

  const activities = await Activity.find({ isApproved: true, ageGroup: student.ageGroup })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  const recommended = recommendationEngine({
    student,
    recentProgress: recent,
    activityCatalog: activities
  });

  return sendSuccess(res, { activities: recommended }, 'OK');
});

const startActivity = asyncHandler(async (req, res) => {
  const student = await getMyStudent(req);
  const assignment = await ActivityAssignment.findOne({
    studentId: student._id,
    activityId: req.params.id
  }).lean();
  if (!assignment) {
    const err = new Error('Activity not assigned');
    err.statusCode = 403;
    throw err;
  }
  const activity = await Activity.findById(req.params.id).lean();
  if (!activity) {
    const err = new Error('Activity not found');
    err.statusCode = 404;
    throw err;
  }
  return sendSuccess(res, { activity }, 'OK');
});

const completeActivity = asyncHandler(async (req, res) => {
  const student = await getMyStudent(req);
  const { accuracy, timeTaken, completionRate, cognitiveSkillPracticed } = req.body;
  // Normalize difficultyLevel: accept 'easy' from client, store as 'beginner'
  let difficultyLevel = req.body.difficultyLevel;
  if (difficultyLevel === 'easy') difficultyLevel = 'beginner';

  const assignment = await ActivityAssignment.findOne({
    studentId: student._id,
    activityId: req.params.id
  }).populate('activityId', 'title');
  if (!assignment) {
    const err = new Error('Activity not assigned');
    err.statusCode = 403;
    throw err;
  }

  const earnedStars = starsForAccuracy(Number(accuracy));

  const progress = await Progress.create({
    studentId: student._id,
    activityId: req.params.id,
    attemptNumber: 1,
    accuracy,
    timeTaken,
    completionRate,
    starsEarned: earnedStars,
    difficultyLevel,
    cognitiveSkillPracticed,
    sessionDate: new Date(),
    teacherReviewed: true
  });

  assignment.isCompleted = true;
  assignment.completedAt = new Date();
  assignment.accuracy = accuracy;
  assignment.starsEarned = earnedStars;
  assignment.timeTaken = timeTaken;
  assignment.score = Math.round(accuracy * 10 + Math.max(0, 300 - timeTaken) * 0.5);
  assignment.cognitiveSkillPracticed = cognitiveSkillPracticed;
  await assignment.save();

  // ── Update Student gamification stats ──
  const previousLevel = student.currentLevel || 1;
  student.totalStars = (student.totalStars || 0) + earnedStars;
  calculateStreak(student);
  const newLevel = levelForStars(student.totalStars);
  const newMeta = levelMetaForStars(student.totalStars);
  student.currentLevel = newLevel;
  student.levelName = newMeta.name;
  await student.save();

  const leveledUp = newLevel > previousLevel;

  // ── Check & award badges ──
  await checkAndAwardBadges(student._id);
  const updatedStudent = await Student.findById(student._id).lean();

  // ── Resolve student name for notifications ──
  const studentUser = await User.findById(student.userId).select('name').lean();
  const studentName = studentUser?.name || 'A student';
  const actTitle = assignment.activityId?.title || 'an activity';

  // ── Notify assigned teacher ──
  if (student.assignedTeacher) {
    await Notification.create({
      userId: student.assignedTeacher,
      title: 'Activity Completed 🎉',
      message: `${studentName} completed ${actTitle} with ${accuracy}% accuracy and earned ${earnedStars} ⭐!`,
      type: 'achievement'
    });
  }

  // ── Notify parent ──
  if (student.parentId) {
    await Notification.create({
      userId: student.parentId,
      title: 'Your Child Completed an Activity! 🎉',
      message: `${studentName} completed "${actTitle}" with ${accuracy}% accuracy, earned ${earnedStars} ⭐, and now has ${updatedStudent.totalStars} total stars!`,
      type: 'achievement'
    });
  }

  // ── Notify on level-up ──
  if (leveledUp) {
    const levelNotifs = [
      { userId: student.userId, title: 'Level Up! 🚀', message: `Congratulations! You reached Level ${newLevel} — ${newMeta.name} ${newMeta.emoji}!`, type: 'level_up' }
    ];
    if (student.assignedTeacher) levelNotifs.push({ userId: student.assignedTeacher, title: 'Student Leveled Up! 🚀', message: `${studentName} reached Level ${newLevel} — ${newMeta.name}!`, type: 'level_up' });
    if (student.parentId) levelNotifs.push({ userId: student.parentId, title: 'Your Child Leveled Up! 🚀', message: `${studentName} reached Level ${newLevel} — ${newMeta.name} ${newMeta.emoji}!`, type: 'level_up' });
    await Notification.insertMany(levelNotifs);
  }

  // ── Notify teacher for outstanding performance ──
  if (student.assignedTeacher && Number(accuracy) >= 90) {
    await Notification.create({
      userId: student.assignedTeacher,
      title: 'Outstanding Student Performance 🌟',
      message: `${studentName} delivered an outstanding performance in ${actTitle} with ${accuracy}% accuracy.`,
      type: 'achievement'
    });
  }

  const progressPayload = {
    studentUserId: String(student.userId),
    studentId: String(student._id),
    source: 'activity',
    event: 'completed',
    at: new Date().toISOString()
  };
  emitProgressUpdateToUser(student.userId, progressPayload);
  if (student.assignedTeacher) emitProgressUpdateToUser(student.assignedTeacher, progressPayload);
  if (student.parentId) emitProgressUpdateToUser(student.parentId, progressPayload);

  return sendSuccess(res, {
    progress,
    starsEarned: earnedStars,
    totalStars: updatedStudent.totalStars,
    totalBadges: updatedStudent.totalBadges,
    currentLevel: updatedStudent.currentLevel,
    levelName: updatedStudent.levelName,
    streakDays: updatedStudent.streakDays,
    bestStreak: updatedStudent.bestStreak,
    leveledUp,
  }, 'Completed', 201);
});

const saveProgress = asyncHandler(async (req, res) => {
  // Lightweight save point for client; stored as Progress with completionRate < 100
  const student = await getMyStudentLean(req);
  const { accuracy, timeTaken, completionRate, cognitiveSkillPracticed } = req.body;
  let difficultyLevel = req.body.difficultyLevel;
  if (difficultyLevel === 'easy') difficultyLevel = 'beginner';

  const assignment = await ActivityAssignment.findOne({
    studentId: student._id,
    activityId: req.params.id
  }).lean();
  if (!assignment) {
    const err = new Error('Activity not assigned');
    err.statusCode = 403;
    throw err;
  }

  const progress = await Progress.create({
    studentId: student._id,
    activityId: req.params.id,
    attemptNumber: 1,
    accuracy,
    timeTaken,
    completionRate,
    starsEarned: 0,
    difficultyLevel,
    cognitiveSkillPracticed,
    sessionDate: new Date(),
    teacherReviewed: true
  });

  const progressPayload = {
    studentUserId: String(student.userId),
    studentId: String(student._id),
    source: 'activity',
    event: 'saved',
    at: new Date().toISOString()
  };
  emitProgressUpdateToUser(student.userId, progressPayload);
  if (student.assignedTeacher) emitProgressUpdateToUser(student.assignedTeacher, progressPayload);
  if (student.parentId) emitProgressUpdateToUser(student.parentId, progressPayload);

  return sendSuccess(res, { progress }, 'Saved', 201);
});

const assignedWorksheets = asyncHandler(async (req, res) => {
  const student = await getMyStudent(req);
  const worksheets = await Worksheet.find({ isApproved: true, assignedTo: student._id })
    .sort({ createdAt: -1 })
    .lean();

  // Enrich each worksheet with isCompleted status
  const enriched = worksheets.map(w => {
    const completed = (w.completedBy || []).some(c => String(c.studentId) === String(student._id));
    return { ...w, isCompleted: completed };
  });

  return sendSuccess(res, { worksheets: enriched }, 'OK');
});

const getWorksheetLibrary = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  
  // Calculate Progress stats for unlocks
  const allProgress = await Progress.find({ studentId: student._id, worksheetId: { $ne: null } }).lean();
  
  let beginnerCount = 0; let beginnerAccSum = 0;
  let mediumCount = 0; let mediumAccSum = 0;
  
  allProgress.forEach(p => {
    if (p.difficultyLevel === 'beginner') {
      beginnerCount++;
      beginnerAccSum += p.accuracy;
    } else if (p.difficultyLevel === 'medium') {
      mediumCount++;
      mediumAccSum += p.accuracy;
    }
  });

  const avgBeginnerAcc = beginnerCount > 0 ? (beginnerAccSum / beginnerCount) : 0;
  const avgMediumAcc = mediumCount > 0 ? (mediumAccSum / mediumCount) : 0;

  // Progression Logic
  let unlockedLevels = ['beginner'];
  if (beginnerCount >= 40 && avgBeginnerAcc >= 70) {
    unlockedLevels.push('medium');
  }
  if (mediumCount >= 60 && avgMediumAcc >= 75 && unlockedLevels.includes('medium')) {
    unlockedLevels.push('advanced');
  }

  // Fetch categorized worksheets
  const allWorksheets = await Worksheet.find({ isApproved: true }).lean();
  const { WORKSHEET_CATEGORIES } = require('../utils/constants');

  // Dynamically discover all categories (standard + custom teacher-created ones)
  const dbCategories = [...new Set(allWorksheets.map(w => w.category).filter(Boolean))];
  const allCategories = [...new Set([...WORKSHEET_CATEGORIES, ...dbCategories])];

  // Group by Category
  const library = allCategories.map(category => {
    return {
      categoryName: category,
      beginner: allWorksheets.filter(w => w.category === category && w.difficultyLevel === 'beginner'),
      medium: allWorksheets.filter(w => w.category === category && w.difficultyLevel === 'medium'),
      advanced: allWorksheets.filter(w => w.category === category && w.difficultyLevel === 'advanced')
    }
  }).filter(c => c.beginner.length > 0 || c.medium.length > 0 || c.advanced.length > 0);

  return sendSuccess(res, { library, unlockedLevels }, 'OK');
});

const submitWorksheet = asyncHandler(async (req, res) => {
  const student = await getMyStudent(req);
  const worksheet = await Worksheet.findById(req.params.id).lean();
  if (!worksheet) {
    const err = new Error('Worksheet not found');
    err.statusCode = 404;
    throw err;
  }
  // Allow submission if: worksheet is approved (library) OR in assignedTo OR has an ActivityAssignment
  const isApprovedLibrary = worksheet.isApproved === true;
  const isDirectlyAssigned = (worksheet.assignedTo || []).map(String).includes(String(student._id));
  const hasTeacherAssignment = await ActivityAssignment.findOne({ studentId: student._id, worksheetId: worksheet._id }).lean();
  if (!isApprovedLibrary && !isDirectlyAssigned && !hasTeacherAssignment) {
    const err = new Error('Worksheet not assigned');
    err.statusCode = 403;
    throw err;
  }

  const { accuracy, timeTaken, completionRate, cognitiveSkillPracticed, hintsUsed = 0, isFastCompletion = false } = req.body;
  let difficultyLevel = req.body.difficultyLevel;
  if (difficultyLevel === 'easy') difficultyLevel = 'beginner';

  const earnedStars = starsForAccuracy(Number(accuracy), Number(hintsUsed), isFastCompletion);

  const progress = await Progress.create({
    studentId: student._id,
    worksheetId: worksheet._id,
    attemptNumber: 1,
    accuracy,
    timeTaken,
    hintsUsed,
    completionRate,
    starsEarned: earnedStars,
    difficultyLevel,
    cognitiveSkillPracticed,
    sessionDate: new Date(),
    teacherReviewed: false
  });

  // ── Update Student gamification stats ──
  const previousLevel = student.currentLevel || 1;
  student.totalStars = (student.totalStars || 0) + earnedStars;
  calculateStreak(student);
  const newLevel = levelForStars(student.totalStars);
  const newMeta = levelMetaForStars(student.totalStars);
  student.currentLevel = newLevel;
  student.levelName = newMeta.name;
  await student.save();

  const leveledUp = newLevel > previousLevel;

  // ── Check & award badges ──
  await checkAndAwardBadges(student._id);
  const updatedStudent = await Student.findById(student._id).lean();

  // ── Resolve student name ──
  const studentUser = await User.findById(student.userId).select('name').lean();
  const studentName = studentUser?.name || 'A student';

  // ── Notify assigned teacher ──
  if (student.assignedTeacher) {
    await Notification.create({
      userId: student.assignedTeacher,
      title: 'Worksheet Submitted 📄',
      message: `${studentName} submitted "${worksheet.title}" with ${accuracy}% accuracy and earned ${earnedStars} ⭐!`,
      type: 'assignment'
    });
  }

  // ── Notify parent ──
  if (student.parentId) {
    await Notification.create({
      userId: student.parentId,
      title: 'Your Child Submitted a Worksheet! 📄',
      message: `${studentName} submitted "${worksheet.title}" with ${accuracy}% accuracy, earned ${earnedStars} ⭐, and now has ${updatedStudent.totalStars} total stars!`,
      type: 'assignment'
    });
  }

  // ── Notify on level-up ──
  if (leveledUp) {
    const levelNotifs = [
      { userId: student.userId, title: 'Level Up! 🚀', message: `Congratulations! You reached Level ${newLevel} — ${newMeta.name} ${newMeta.emoji}!`, type: 'level_up' }
    ];
    if (student.assignedTeacher) levelNotifs.push({ userId: student.assignedTeacher, title: 'Student Leveled Up! 🚀', message: `${studentName} reached Level ${newLevel} — ${newMeta.name}!`, type: 'level_up' });
    if (student.parentId) levelNotifs.push({ userId: student.parentId, title: 'Your Child Leveled Up! 🚀', message: `${studentName} reached Level ${newLevel} — ${newMeta.name} ${newMeta.emoji}!`, type: 'level_up' });
    await Notification.insertMany(levelNotifs);
  }

  // ── Notify teacher for outstanding worksheet performance ──
  if (student.assignedTeacher && Number(accuracy) >= 90) {
    await Notification.create({
      userId: student.assignedTeacher,
      title: 'Outstanding Worksheet Performance 🌟',
      message: `${studentName} delivered outstanding work on "${worksheet.title}" with ${accuracy}% accuracy.`,
      type: 'achievement'
    });
  }

  // Track worksheet completion (only if not already marked)
  const alreadyCompleted = (worksheet.completedBy || []).some(c => String(c.studentId) === String(student._id));
  if (!alreadyCompleted) {
    await Worksheet.findByIdAndUpdate(worksheet._id, {
      $addToSet: { completedBy: { studentId: student._id, completedAt: new Date() } }
    });
  }

  // ── Mark the ActivityAssignment as completed (if assigned by teacher) ──
  const teacherAssignment = await ActivityAssignment.findOne({
    studentId: student._id,
    worksheetId: worksheet._id,
    isCompleted: false
  });
  if (teacherAssignment) {
    teacherAssignment.isCompleted = true;
    teacherAssignment.completedAt = new Date();
    teacherAssignment.accuracy = accuracy;
    teacherAssignment.starsEarned = earnedStars;
    teacherAssignment.timeTaken = timeTaken;
    teacherAssignment.score = Math.round(accuracy * 10 + Math.max(0, 300 - timeTaken) * 0.5);
    teacherAssignment.cognitiveSkillPracticed = cognitiveSkillPracticed;
    await teacherAssignment.save();
  }

  const progressPayload = {
    studentUserId: String(student.userId),
    studentId: String(student._id),
    source: 'worksheet',
    event: 'completed',
    at: new Date().toISOString()
  };
  emitProgressUpdateToUser(student.userId, progressPayload);
  if (student.assignedTeacher) emitProgressUpdateToUser(student.assignedTeacher, progressPayload);
  if (student.parentId) emitProgressUpdateToUser(student.parentId, progressPayload);

  return sendSuccess(res, {
    progress,
    starsEarned: earnedStars,
    totalStars: updatedStudent.totalStars,
    totalBadges: updatedStudent.totalBadges,
    currentLevel: updatedStudent.currentLevel,
    levelName: updatedStudent.levelName,
    streakDays: updatedStudent.streakDays,
    bestStreak: updatedStudent.bestStreak,
    leveledUp,
  }, 'Worksheet submitted', 201);
});

const myProgress = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const progress = await Progress.find({
    studentId: student._id,
    completionRate: { $gte: 100 }
  })
    .sort({ sessionDate: -1 })
    .limit(200)
    .lean();
  return sendSuccess(res, { progress }, 'OK');
});

const myGamification = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const worksheetsCount = await Progress.countDocuments({ studentId: student._id, worksheetId: { $ne: null } });

  const calculatedLevel = require('../utils/gamification').levelForWorksheets(worksheetsCount);

  if (student.currentLevel !== calculatedLevel) {
    await Student.findByIdAndUpdate(student._id, { currentLevel: calculatedLevel });
  }

  // Periodic fallback check for badges
  await checkAndAwardBadges(student._id);

  const updatedStudent = await Student.findById(student._id).lean();

  return sendSuccess(
    res,
    {
      totalStars: updatedStudent.totalStars,
      totalBadges: updatedStudent.totalBadges,
      currentLevel: updatedStudent.currentLevel,
      levelName: updatedStudent.levelName || 'Beginner',
      streakDays: updatedStudent.streakDays || 0,
      bestStreak: updatedStudent.bestStreak || 0,
      worksheetsCompleted: worksheetsCount,
      level: levelMeta(updatedStudent.currentLevel || 1)
    },
    'OK'
  );
});
const myBadges = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);

  const badges = await StudentBadge.find({ studentId: student._id })
    .populate({
      path: 'badgeId',
      select: 'name icon description'
    })
    .sort({ earnedAt: -1 })
    .lean();

  return sendSuccess(res, { badges }, 'OK');
});
const myFeedback = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const feedbacks = await Feedback.find({ studentId: student._id })
    .sort({ createdAt: -1 })
    .populate({ path: 'teacherId', select: 'name email profilePhoto' })
    .lean();
  return sendSuccess(res, { feedback: feedbacks }, 'OK');
});

/* ── Mood Logging ── */
const logMood = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);

  // Prevent duplicate entry for same day
  const existing = await MoodLog.findOne({ studentId: student._id, loggedAt: { $gte: today, $lt: tomorrow } });
  if (existing) return sendSuccess(res, { mood: existing }, 'Mood already logged today');

  const { mood } = req.body;
  const entry = await MoodLog.create({ studentId: student._id, mood });

  // If sad, notify assigned teacher
  if (mood === 'sad' && student.assignedTeacher) {
    await Notification.create({
      userId: student.assignedTeacher,
      title: 'Student Mood Alert',
      message: `${student.userId?.name || 'A student'} logged a sad mood today and may need support.`,
      type: 'mood_alert'
    });
    entry.notifiedTeacher = true;
    await entry.save();
  }
  return sendSuccess(res, { mood: entry }, 'Mood logged');
});

const getTodayMood = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
  const mood = await MoodLog.findOne({ studentId: student._id, loggedAt: { $gte: today, $lt: tomorrow } }).lean();
  return sendSuccess(res, { mood }, 'OK');
});

const getInProgressActivities = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const inProgress = await Progress.find({ studentId: student._id, completionRate: { $lt: 100, $gt: 0 } })
    .sort({ updatedAt: -1 })
    .limit(5)
    .populate({ path: 'activityId', select: 'title type thumbnailUrl estimatedTime' })
    .lean();
  return sendSuccess(res, { activities: inProgress }, 'OK');
});

const getNotifications = asyncHandler(async (req, res) => {
  const isHomeContext = String(req.query?.context || '').toLowerCase() === 'home';
  const now = new Date();

  let notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  if (notifications.length === 0) {
    const welcome = await Notification.create({
      userId: req.user._id,
      title: 'Welcome! 🎉',
      message: `Hi ${req.user.name || 'there'}! Welcome to your magical learning adventure! ✨🎈 Let's get started!`,
      type: 'encouragement'
    });
    notifications = [welcome.toObject()];
  }

  if (isHomeContext) {
    const hasActiveBanner = notifications.some(
      n => !n.isRead && !n.isBannerDismissed && n.bannerVisibleUntil && new Date(n.bannerVisibleUntil) > now
    );

    if (!hasActiveBanner) {
      const pending = notifications.find(
        n => !n.isRead && !n.isBannerDismissed && !n.bannerVisibleUntil
      );

      if (pending?._id) {
        const activatedUntil = new Date(Date.now() + 10000);
        await Notification.findOneAndUpdate(
          { _id: pending._id, userId: req.user._id, isRead: false, isBannerDismissed: false },
          { bannerVisibleUntil: activatedUntil }
        );

        notifications = notifications.map((n) =>
          String(n._id) === String(pending._id) ? { ...n, bannerVisibleUntil: activatedUntil } : n
        );
      }
    }
  }

  return sendSuccess(res, { notifications }, 'OK');
});

const markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true }
  );
  return sendSuccess(res, null, 'Notification dismissed');
});

const dismissBanner = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isBannerDismissed: true, bannerVisibleUntil: new Date() }
  );
  return sendSuccess(res, null, 'Banner dismissed');
});

/* ── Announcements ── */
const getStudentAnnouncements = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  if (!student.assignedTeacher) {
    return sendSuccess(res, { announcements: [] }, 'No assigned teacher');
  }

  // Audience: 'all', 'students', or 'specific' + targetStudents includes student
  const announcements = await Announcement.find({
    teacherId: student.assignedTeacher,
    $or: [
      { audience: { $in: ['all', 'students'] } },
      { audience: 'specific', targetStudents: student._id }
    ]
  }).sort({ createdAt: -1 }).lean();

  return sendSuccess(res, { announcements }, 'OK');
});

/* ── NEW DASHBOARD ENDPOINTS ── */

const dashboardStats = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  startOfWeek.setHours(0,0,0,0);
  
  const weeklyProgress = await Progress.find({ studentId: student._id, sessionDate: { $gte: startOfWeek } }).lean();
  const weekStars = weeklyProgress.reduce((sum, p) => sum + (p.starsEarned || 0), 0);
  
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
  const todayActivities = await Progress.countDocuments({ studentId: student._id, sessionDate: { $gte: today, $lt: tomorrow } });
  
  const allProgress = await Progress.find({ studentId: student._id }).lean();
  const activitiesDone = allProgress.length;
  const avgAccuracy = activitiesDone ? Math.round(allProgress.reduce((sum, p) => sum + p.accuracy, 0) / activitiesDone) : 0;
  
  const startOfLastWeek = new Date(startOfWeek);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
  const lastWeekProgress = await Progress.find({ studentId: student._id, sessionDate: { $gte: startOfLastWeek, $lt: startOfWeek } }).lean();
  const lastWeekAccuracy = lastWeekProgress.length ? Math.round(lastWeekProgress.reduce((sum, p) => sum + p.accuracy, 0) / lastWeekProgress.length) : 0;

  return sendSuccess(res, {
    totalStars: student.totalStars || 0,
    weekStars,
    streakDays: student.streakDays || 0,
    bestStreak: Math.max(student.bestStreak || 0, student.streakDays || 0),
    activitiesDone,
    todayActivities,
    avgAccuracy,
    lastWeekAccuracy
  }, 'OK');
});

const weeklyStars = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0,0,0,0);
  
  const progress = await Progress.find({ studentId: student._id, sessionDate: { $gte: sevenDaysAgo } }).lean();
  
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayStart = new Date(d); dayStart.setHours(0,0,0,0);
    const dayEnd = new Date(d); dayEnd.setHours(23,59,59,999);
    
    const dayProgs = progress.filter(p => p.sessionDate >= dayStart && p.sessionDate <= dayEnd);
    const stars = dayProgs.reduce((sum, p) => sum + (p.starsEarned || 0), 0);
    days.push({ day: dayName, date: d.toISOString(), stars });
  }
  
  const maxStars = Math.max(...days.map(d => d.stars), 10);
  return sendSuccess(res, { weeklyData: days, maxStars }, 'OK');
});

const accuracyTrend = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  
  const today = new Date();
  const day = today.getDay(); // 0 is Sunday, 1 is Monday...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);
  monday.setHours(0,0,0,0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23,59,59,999);
  
  const progress = await Progress.find({ 
    studentId: student._id, 
    sessionDate: { $gte: monday, $lte: sunday } 
  }).lean();
  
  const trend = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dayStart = new Date(d); dayStart.setHours(0,0,0,0);
    const dayEnd = new Date(d); dayEnd.setHours(23,59,59,999);
    
    const dayProgs = progress.filter(p => p.sessionDate >= dayStart && p.sessionDate <= dayEnd);
    const accuracy = dayProgs.length ? Math.round(dayProgs.reduce((sum, p) => sum + p.accuracy, 0) / dayProgs.length) : 0;
    
    trend.push({ day: d.toLocaleDateString('en-US', { weekday: 'short' }), date: d.toISOString(), accuracy });
  }
  
  return sendSuccess(res, { trend }, 'OK');
});

const skillMap = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const progress = await Progress.find({ studentId: student._id }).lean();
  
  const skills = {};
  progress.forEach(p => {
    const sk = p.cognitiveSkillPracticed || 'General';
    if (!skills[sk]) skills[sk] = { count: 0, sumAcc: 0 };
    skills[sk].count += 1;
    skills[sk].sumAcc += p.accuracy || 0;
  });
  
  const emap = {
    'Attention': '🎯',
    'Memory': '🧠',
    'Logic': '🧩',
    'Language': '🗣️',
    'Motor': '🏃',
    'Visual': '👁️',
    'Math': '🔢',
    'Reading': '📚',
    'General': '🌟'
  };
  const skillColors = ['#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#0ea5e9'];
  
  const skillData = Object.keys(skills).map((sk, idx) => ({
    skill: sk,
    emoji: emap[sk] || '💡',
    score: Math.round(skills[sk].sumAcc / skills[sk].count),
    color: skillColors[idx % skillColors.length]
  })).sort((a,b) => b.score - a.score);
  
  return sendSuccess(res, { skills: skillData.slice(0, 6) }, 'OK');
});

const activityTypes = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const progress = await Progress.find({ studentId: student._id }).populate({ path: 'activityId', select: 'type' }).lean();
  
  const types = {};
  progress.forEach(p => {
    const type = p.activityId?.type || 'cognitive';
    if (!types[type]) types[type] = 0;
    types[type] += 1;
  });
  
  const total = progress.length || 1;
  const colors = ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#fbbf24'];
  
  let i = 0;
  const typeData = Object.keys(types).map(t => {
    const d = { name: t.charAt(0).toUpperCase() + t.slice(1), count: types[t], percentage: Math.round((types[t]/total)*100), color: colors[i % colors.length] };
    i++;
    return d;
  }).sort((a,b) => b.count - a.count);
  
  return sendSuccess(res, { types: typeData, totalActivities: progress.length }, 'OK');
});

const heatmap = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const days28Ago = new Date();
  days28Ago.setDate(days28Ago.getDate() - 27);
  days28Ago.setHours(0,0,0,0);
  
  const progress = await Progress.find({ studentId: student._id, sessionDate: { $gte: days28Ago } }).lean();
  
  const grid = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStart = new Date(d); dayStart.setHours(0,0,0,0);
    const dayEnd = new Date(d); dayEnd.setHours(23,59,59,999);
    
    const count = progress.filter(p => p.sessionDate >= dayStart && p.sessionDate <= dayEnd).length;
    grid.push({ date: d.toISOString(), count });
  }
  
  return sendSuccess(res, { heatmap: grid }, 'OK');
});

const streakCalendar = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const progress = await Progress.find({ studentId: student._id, sessionDate: { $gte: startOfMonth } }).lean();
  
  const activeDays = new Set();
  progress.forEach(p => {
    if(p.sessionDate) {
      const d = new Date(p.sessionDate);
      activeDays.add(d.getDate());
    }
  });
  
  return sendSuccess(res, { 
    currentStreak: student.streakDays || 0, 
    bestStreak: Math.max(student.bestStreak || 0, student.streakDays || 0),
    activeDays: Array.from(activeDays)
  }, 'OK');
});

const learningTime = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  const progress = await Progress.find({ studentId: student._id }).lean();
  
  const counts = [0, 0, 0, 0, 0, 0];
  const slotNames = ['6am', '9am', '12pm', '3pm', '6pm', '9pm'];
  
  progress.forEach(p => {
    if(p.sessionDate) {
      const hour = new Date(p.sessionDate).getHours();
      if (hour >= 6 && hour < 9) counts[0]++;
      else if (hour >= 9 && hour < 12) counts[1]++;
      else if (hour >= 12 && hour < 15) counts[2]++;
      else if (hour >= 15 && hour < 18) counts[3]++;
      else if (hour >= 18 && hour < 21) counts[4]++;
      else counts[5]++;
    }
  });
  
  let peakSlot = '6am';
  let maxCount = 0;
  const timeData = counts.map((count, i) => {
    if (count > maxCount) { maxCount = count; peakSlot = slotNames[i]; }
    return { slot: slotNames[i], count };
  });
  
  // fallback if 0
  if (maxCount === 0) peakSlot = '6am';
  
  return sendSuccess(res, { timeData, peakSlot, maxCount: maxCount || 1 }, 'OK');
});

const dashboardMissions = asyncHandler(async (req, res) => {
  const student = await getMyStudentLean(req);
  
  const assignments = await ActivityAssignment.find({ studentId: student._id })
    .populate({ path: 'activityId', select: 'title type difficultyLevel cognitiveSkill' })
    .lean();
    
  const today = new Date(); today.setHours(0,0,0,0);
  
  let todayMissions = assignments.filter(a => {
    if (a.assignedAt) {
      const assignedDate = new Date(a.assignedAt);
      return assignedDate >= today || !a.isCompleted;
    }
    return !a.isCompleted;
  });
  
  // ensure we have something
  // If no assignments, fallback to empty
  if(!todayMissions.length) {
      todayMissions = assignments.slice(0, 3);
  }
  
  const todaysCompleted = todayMissions.filter(m => m.isCompleted).length;
  
  const missionsList = todayMissions.slice(0, 5).map(m => ({
    id: m.activityId?._id || m._id,
    assignId: m._id,
    name: m.activityId?.title || 'Daily Activity',
    icon: m.activityId?.type === 'puzzle' ? '🧩' : m.activityId?.type === 'memory' ? '🧠' : '🎮',
    isCompleted: m.isCompleted,
    progressCurrent: m.isCompleted ? 1 : 0,
    progressTotal: 1,
    reward: 5,
    color: '#a855f7'
  }));
  
  return sendSuccess(res, { missions: missionsList, todaysCompleted, totalToday: missionsList.length || 1 }, 'OK');
});

const reactToFeedback = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reaction } = req.body;
  const validReactions = ['thumbsUp', 'smile', 'star', 'heart'];
  
  if (!validReactions.includes(reaction)) {
    const err = new Error('Invalid reaction type'); err.statusCode = 400; throw err;
  }

  const Feedback = require('../models/Feedback');
  const feedback = await Feedback.findById(id);
  if (!feedback) {
    const err = new Error('Feedback not found'); err.statusCode = 404; throw err;
  }

  // Check if user already reacted
  const existingReaction = feedback.studentReactions.find(r => r.userId.toString() === req.user._id.toString());
  if (existingReaction) {
    if (existingReaction.reactionType === reaction) {
      // Toggle off
      feedback.reactions[reaction] = Math.max(0, feedback.reactions[reaction] - 1);
      feedback.studentReactions = feedback.studentReactions.filter(r => r.userId.toString() !== req.user._id.toString());
    } else {
      // Change reaction
      feedback.reactions[existingReaction.reactionType] = Math.max(0, feedback.reactions[existingReaction.reactionType] - 1);
      feedback.reactions[reaction] = (feedback.reactions[reaction] || 0) + 1;
      existingReaction.reactionType = reaction;
    }
  } else {
    // New reaction
    feedback.reactions[reaction] = (feedback.reactions[reaction] || 0) + 1;
    feedback.studentReactions.push({ userId: req.user._id, reactionType: reaction });
  }

  await feedback.save();

  // Notify teacher when student engages with feedback via reaction
  if (feedback.teacherId) {
    await Notification.create({
      userId: feedback.teacherId,
      title: 'Student Reacted to Feedback ❤️',
      message: `${req.user.name || 'Student'} reacted with ${reaction} on your feedback.`,
      type: 'feedback'
    });
  }
  return sendSuccess(res, { feedback }, 'Reaction updated');
});

module.exports = {
  dashboard,
  dashboardStats,
  weeklyStars,
  accuracyTrend,
  skillMap,
  activityTypes,
  heatmap,
  streakCalendar,
  learningTime,
  dashboardMissions,
  assignedActivities,
  recommendedActivities,
  startActivity,
  completeActivity,
  saveProgress,
  assignedWorksheets,
  submitWorksheet,
  myProgress,
  myGamification,
  myBadges,
  getWorksheetLibrary,
  myFeedback,
  logMood,
  getTodayMood,
  getInProgressActivities,
  getNotifications,
  markNotificationRead,
  dismissBanner,
  getStudentAnnouncements,
  reactToFeedback
};
