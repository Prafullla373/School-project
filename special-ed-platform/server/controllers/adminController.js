const User = require('../models/User');
const Student = require('../models/Student');
const Activity = require('../models/Activity');
const Worksheet = require('../models/Worksheet');
const Progress = require('../models/Progress');
const Report = require('../models/Report');
const SchoolSettings = require('../models/SchoolSettings');
const Announcement = require('../models/Announcement');
const StudentBadge = require('../models/StudentBadge');

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { AGE_GROUPS, DIFFICULTY_LEVELS } = require('../utils/constants');

const dashboardStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [totalStudents, totalTeachers, totalParents, totalAdmins, activeTodayStudents, activeWeekStudents, activeMonthStudents, totalActivities, pendingActivities, totalWorksheets, recentUsers, totalAnnouncements, recentProgress, avgAccResult] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'parent' }),
    User.countDocuments({ role: 'admin' }),
    Progress.distinct('studentId', { sessionDate: { $gte: todayStart } }),
    Progress.distinct('studentId', { sessionDate: { $gte: weekAgo } }),
    Progress.distinct('studentId', { sessionDate: { $gte: monthAgo } }),
    Activity.countDocuments({}),
    Activity.countDocuments({ isApproved: false }),
    Worksheet.countDocuments({}),
    User.find({}).sort({ createdAt: -1 }).limit(8).select('name email role createdAt profilePhoto').lean(),
    Announcement.countDocuments({}),
    Progress.find({}).sort({ sessionDate: -1 }).limit(5).populate('studentId', 'userId').lean(),
    Progress.aggregate([{ $group: { _id: null, avg: { $avg: '$accuracy' } } }])
  ]);

  const totalUsers = totalStudents + totalTeachers + totalParents + totalAdmins;
  const avgAccuracy = avgAccResult?.[0]?.avg ? Math.round(avgAccResult[0].avg) : 0;
  const activeToday = activeTodayStudents.length;
  const activeWeek = activeWeekStudents.length;
  const activeMonth = activeMonthStudents.length;

  // Platform-wide gamification stats
  const [platformStarsAgg, totalBadgesAwarded, avgStreakAgg, topStudents] = await Promise.all([
    Student.aggregate([{ $group: { _id: null, totalStars: { $sum: '$totalStars' } } }]),
    StudentBadge.countDocuments({}),
    Student.aggregate([{ $group: { _id: null, avgStreak: { $avg: '$streakDays' }, avgBest: { $avg: '$bestStreak' } } }]),
    Student.find({}).sort({ totalStars: -1 }).limit(5).populate('userId', 'name profilePhoto').lean()
  ]);

  const platformTotalStars = platformStarsAgg[0]?.totalStars || 0;
  const avgStreak = avgStreakAgg[0]?.avgStreak ? Math.round(avgStreakAgg[0].avgStreak * 10) / 10 : 0;
  const avgBestStreak = avgStreakAgg[0]?.avgBest ? Math.round(avgStreakAgg[0].avgBest * 10) / 10 : 0;

  // 7-day registration trend
  const regTrend = [];
  for (let i = 6; i >= 0; i--) {
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
    const count = await User.countDocuments({ createdAt: { $gte: dayStart, $lt: dayEnd } });
    regTrend.push({ day: dayStart.toLocaleDateString('en', { weekday: 'short' }), count });
  }

  return sendSuccess(res, {
    totalUsers, students: totalStudents, teachers: totalTeachers, parents: totalParents, admins: totalAdmins,
    activeToday, activeWeek, activeMonth,
    totalActivities, approvedActivities: totalActivities - pendingActivities, pendingActivities,
    totalWorksheets, totalAnnouncements, avgAccuracy,
    recentUsers, regTrend,
    recentProgress: recentProgress.slice(0, 5),
    pendingActivityList: await Activity.find({ isApproved: false }).sort({ createdAt: -1 }).limit(5).lean(),
    // Platform gamification
    platformTotalStars,
    totalBadgesAwarded,
    avgStreak,
    avgBestStreak,
    topStudents: topStudents.map(s => ({
      _id: s._id,
      name: s.userId?.name || 'Student',
      profilePhoto: s.userId?.profilePhoto || null,
      totalStars: s.totalStars || 0,
      currentLevel: s.currentLevel || 1,
      levelName: s.levelName || 'Beginner',
      streakDays: s.streakDays || 0,
      totalBadges: s.totalBadges || 0,
    })),
  }, 'OK');
});

const listUsers = asyncHandler(async (req, res) => {
  const { role, isActive, q } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === true || isActive === 'true';
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } }
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { users }, 'OK');
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email }).lean();
  if (exists) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }
  const user = await User.create({ name, email, password, role });
  return sendSuccess(res, { user: { _id: user._id, name: user.name, email: user.email, role: user.role } }, 'User created', 201);
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const { name, email, password, role, isActive } = req.body;
  if (email && email !== user.email) {
    const exists = await User.findOne({ email }).lean();
    if (exists) {
      const err = new Error('Email already registered');
      err.statusCode = 409;
      throw err;
    }
    user.email = email;
  }
  if (name) user.name = name;
  if (role) user.role = role;
  if (typeof isActive === 'boolean') user.isActive = isActive;
  if (password) user.password = password;

  await user.save();
  return sendSuccess(
    res,
    { user: { _id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive } },
    'User updated'
  );
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  await user.deleteOne();
  return sendSuccess(res, {}, 'User deleted');
});

const pendingActivities = asyncHandler(async (_req, res) => {
  const activities = await Activity.find({ isApproved: false }).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { activities }, 'OK');
});

const approveActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    const err = new Error('Activity not found');
    err.statusCode = 404;
    throw err;
  }
  activity.isApproved = req.body.isApproved !== undefined ? req.body.isApproved : true;
  await activity.save();
  return sendSuccess(res, { activity }, activity.isApproved ? 'Activity approved' : 'Activity set to not approved');
});

const analyticsCognitive = asyncHandler(async (_req, res) => {
  // Simple skill-level aggregation; expanded later for heatmap/radar
  const agg = await Progress.aggregate([
    {
      $group: {
        _id: '$cognitiveSkillPracticed',
        avgAccuracy: { $avg: '$accuracy' },
        sessions: { $sum: 1 }
      }
    },
    { $sort: { sessions: -1 } }
  ]);
  return sendSuccess(res, { skills: agg }, 'OK');
});

const analyticsPlatformUsage = asyncHandler(async (_req, res) => {
  const days = 14;
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const usage = await Progress.aggregate([
    { $match: { sessionDate: { $gte: from } } },
    {
      $group: {
        _id: {
          y: { $year: '$sessionDate' },
          m: { $month: '$sessionDate' },
          d: { $dayOfMonth: '$sessionDate' }
        },
        sessions: { $sum: 1 }
      }
    },
    { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } }
  ]);
  return sendSuccess(res, { usage }, 'OK');
});

const reportsGenerate = asyncHandler(async (req, res) => {
  const { reportType, dateRange, studentId } = req.body;
  const from = new Date(dateRange.from);
  const to = new Date(dateRange.to);

  const filter = { sessionDate: { $gte: from, $lte: to } };
  if (studentId) filter.studentId = studentId;

  const totalSessions = await Progress.countDocuments(filter);
  const avgAccuracyAgg = await Progress.aggregate([
    { $match: filter },
    { $group: { _id: null, avgAccuracy: { $avg: '$accuracy' }, avgCompletionRate: { $avg: '$completionRate' } } }
  ]);
  const avgAccuracy = avgAccuracyAgg[0]?.avgAccuracy || 0;
  const avgCompletionRate = avgAccuracyAgg[0]?.avgCompletionRate || 0;

  const data = {
    totals: { totalSessions },
    averages: {
      avgAccuracy: Math.round(avgAccuracy * 10) / 10,
      avgCompletionRate: Math.round(avgCompletionRate * 10) / 10
    }
  };

  const report = await Report.create({
    generatedBy: req.user._id,
    reportType,
    dateRange: { from, to },
    data,
    studentId: studentId || null
  });

  return sendSuccess(res, { report }, 'Report generated', 201);
});

const reportsList = asyncHandler(async (_req, res) => {
  const reports = await Report.find({}).sort({ generatedAt: -1 }).limit(100).lean();
  return sendSuccess(res, { reports }, 'OK');
});

const getAgeGroups = asyncHandler(async (_req, res) => {
  return sendSuccess(res, { ageGroups: AGE_GROUPS }, 'OK');
});

const getDifficultyLevels = asyncHandler(async (_req, res) => {
  return sendSuccess(res, { difficultyLevels: DIFFICULTY_LEVELS }, 'OK');
});

/* ═══════════════════════════════════════════════════════════
   SCHOOL SETTINGS
═══════════════════════════════════════════════════════════ */
const getSchoolSettings = asyncHandler(async (_req, res) => {
  const settings = await SchoolSettings.getSettings();
  return sendSuccess(res, { settings }, 'OK');
});

const updateSchoolSettings = asyncHandler(async (req, res) => {
  const allowed = ['schoolName', 'tagline', 'themeColor', 'contactEmail', 'contactPhone', 'address', 'website', 'academicYear', 'favicon'];
  const updates = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
  updates.updatedBy = req.user._id;

  let settings = await SchoolSettings.findOneAndUpdate(
    { settingsId: 'default' },
    { $set: updates },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  return sendSuccess(res, { settings }, 'School settings updated');
});

const uploadSchoolLogo = asyncHandler(async (req, res) => {
  const { logo } = req.body; // Base64 data URI string
  if (!logo) {
    const err = new Error('Logo data is required');
    err.statusCode = 400;
    throw err;
  }
  // Validate it looks like a data URI (basic check)
  if (!logo.startsWith('data:image/')) {
    const err = new Error('Invalid image format. Must be a Base64 data URI.');
    err.statusCode = 400;
    throw err;
  }
  // Limit size (~2MB in base64 ≈ 2.7M chars)
  if (logo.length > 3000000) {
    const err = new Error('Logo is too large. Max 2MB.');
    err.statusCode = 400;
    throw err;
  }

  const settings = await SchoolSettings.findOneAndUpdate(
    { settingsId: 'default' },
    { $set: { schoolLogo: logo, updatedBy: req.user._id } },
    { new: true, upsert: true }
  ).lean();

  return sendSuccess(res, { settings }, 'Logo uploaded');
});

/* ═══════════════════════════════════════════════════════════
   ANNOUNCEMENTS (Admin-level, school-wide)
═══════════════════════════════════════════════════════════ */
const getAnnouncements = asyncHandler(async (_req, res) => {
  const announcements = await Announcement.find({}).sort({ createdAt: -1 }).limit(100)
    .populate('teacherId', 'name email role').lean();
  return sendSuccess(res, { announcements }, 'OK');
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, audience, priority } = req.body;
  if (!title || !content) {
    const err = new Error('Title and content are required');
    err.statusCode = 400;
    throw err;
  }
  const announcement = await Announcement.create({
    teacherId: req.user._id, // admin is the author
    title, content,
    audience: audience || 'all',
    priority: priority || 'normal'
  });
  return sendSuccess(res, { announcement }, 'Announcement created', 201);
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const ann = await Announcement.findById(req.params.id);
  if (!ann) {
    const err = new Error('Announcement not found');
    err.statusCode = 404;
    throw err;
  }
  await ann.deleteOne();
  return sendSuccess(res, {}, 'Announcement deleted');
});

/* ═══════════════════════════════════════════════════════════
   CONTENT MANAGEMENT (Worksheets)
═══════════════════════════════════════════════════════════ */
const getWorksheets = asyncHandler(async (_req, res) => {
  const worksheets = await Worksheet.find({}).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { worksheets }, 'OK');
});

const deleteWorksheet = asyncHandler(async (req, res) => {
  const ws = await Worksheet.findById(req.params.id);
  if (!ws) {
    const err = new Error('Worksheet not found');
    err.statusCode = 404;
    throw err;
  }
  await ws.deleteOne();
  return sendSuccess(res, {}, 'Worksheet deleted');
});

module.exports = {
  dashboardStats,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  pendingActivities,
  approveActivity,
  analyticsCognitive,
  analyticsPlatformUsage,
  reportsGenerate,
  reportsList,
  getAgeGroups,
  getDifficultyLevels,
  getSchoolSettings,
  updateSchoolSettings,
  uploadSchoolLogo,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getWorksheets,
  deleteWorksheet
};
