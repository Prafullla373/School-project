const Student = require('../models/Student');
const User = require('../models/User');
const Progress = require('../models/Progress');
const Activity = require('../models/Activity');
const Feedback = require('../models/Feedback');
const StudentBadge = require('../models/StudentBadge');
const Report = require('../models/Report');
const ParentMessage = require('../models/ParentMessage');
const Announcement = require('../models/Announcement');

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const Parent = require('../models/Parent');

async function getChildStudent(req) {
  // Primary: Student.parentId is set
  let student = await Student.findOne({ parentId: req.user._id }).lean();
  if (student) return student;

  // Fallback: look up Parent profile and match by rollNumber or mobile
  const parentProfile = await Parent.findOne({ userId: req.user._id }).lean();
  if (parentProfile) {
    const rollNo = (parentProfile.studentRollNo || '').trim();
    const stuMobile = (parentProfile.studentMobile || '').trim();

    if (rollNo) {
      student = await Student.findOne({ rollNumber: rollNo });
    }
    if (!student && stuMobile) {
      student = await Student.findOne({
        $or: [{ studentMobile: stuMobile }, { parentMobile: stuMobile }]
      });
    }

    // Auto-link for future fast lookups
    if (student && !student.parentId) {
      student.parentId = req.user._id;
      await student.save();
      student = student.toObject();
    } else if (student) {
      student = student.toObject ? student.toObject() : student;
    }
  }

  if (!student) {
    const err = new Error('Linked child not found. Please check your Roll Number or Mobile used during registration.');
    err.statusCode = 404;
    throw err;
  }
  return student;
}

const childProfile = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  const user = await User.findById(student.userId).lean();
  const recentFeedback = await Feedback.findOne({ studentId: student._id })
    .populate('teacherId', 'name profilePhoto')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, { student, user, recentFeedback }, 'OK');
});

const childProgress = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  const progress = await Progress.find({ studentId: student._id }).sort({ sessionDate: -1 }).limit(200).lean();
  return sendSuccess(res, { progress }, 'OK');
});

const childActivities = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  // Return recent activity titles by joining with Activity
  const recent = await Progress.find({ studentId: student._id, activityId: { $ne: null } })
    .sort({ sessionDate: -1 })
    .limit(50)
    .lean();

  const ids = [...new Set(recent.map((r) => String(r.activityId)))].slice(0, 50);
  const activities = await Activity.find({ _id: { $in: ids } })
    .select('title type difficultyLevel thumbnailUrl estimatedTime')
    .lean();

  return sendSuccess(res, { activities }, 'OK');
});

const childFeedback = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  const feedbacks = await Feedback.find({ studentId: student._id })
    .populate('teacherId', 'name profilePhoto')
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
    
  const formattedFeedback = feedbacks.map(f => ({
    ...f,
    teacherName: f.teacherId?.name ?? 'Teacher',
    teacherPhoto: f.teacherId?.profilePhoto ?? null
  }));
  
  return sendSuccess(res, { feedback: formattedFeedback }, 'OK');
});

const childBadges = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  const badges = await StudentBadge.find({ studentId: student._id })
    .populate('badgeId', 'name description iconUrl badgeType')
    .sort({ earnedAt: -1 })
    .limit(200)
    .lean();
  return sendSuccess(res, { badges }, 'OK');
});

const childReports = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  const reports = await Report.find({ studentId: student._id }).sort({ generatedAt: -1 }).limit(50).lean();
  return sendSuccess(res, { reports }, 'OK');
});

const getMessages = asyncHandler(async (req, res) => {
  let messages = await ParentMessage.find({ parentId: req.user._id })
    .sort({ createdAt: -1 })
    .populate({ path: 'teacherId', select: 'name profilePhoto' })
    .populate({ path: 'studentId', select: 'userId', populate: { path: 'userId', select: 'name' } })
    .lean();

  // Mark only teacher-sent unread messages as read when parent opens inbox
  const unreadIds = messages
    .filter(m => !m.isRead && (m.senderRole || 'teacher') === 'teacher')
    .map(m => m._id);
  if (unreadIds.length > 0) {
    await ParentMessage.updateMany({ _id: { $in: unreadIds } }, { $set: { isRead: true, readAt: new Date() } });
    messages = messages.map((m) => (unreadIds.some((id) => String(id) === String(m._id)) ? { ...m, isRead: true } : m));
  }

  return sendSuccess(res, { messages }, 'Messages fetched');
});

const sendMessageToTeacher = asyncHandler(async (req, res) => {
  const { studentId, message, subject = '', type = 'general', priority = 'normal' } = req.body || {};
  if (!studentId || !String(message || '').trim()) {
    const err = new Error('studentId and message are required');
    err.statusCode = 400;
    throw err;
  }

  const student = await getChildStudent(req);
  if (String(student._id) !== String(studentId)) {
    const err = new Error('Invalid student for this parent');
    err.statusCode = 403;
    throw err;
  }
  if (!student.assignedTeacher) {
    const err = new Error('No assigned teacher for this student');
    err.statusCode = 400;
    throw err;
  }

  const msg = await ParentMessage.create({
    teacherId: student.assignedTeacher,
    parentId: req.user._id,
    studentId: student._id,
    senderRole: 'parent',
    subject: String(subject || '').trim(),
    message: String(message).trim(),
    type,
    priority,
  });

  const Notification = require('../models/Notification');
  await Notification.create({
    userId: student.assignedTeacher,
    title: `New parent reply for ${student.name || 'student'}`,
    message: String(message).trim().slice(0, 120),
    type: 'parent-message',
  });

  return sendSuccess(res, { message: msg }, 'Message sent to teacher', 201);
});

const getParentAnnouncements = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  if (!student.assignedTeacher) {
    return sendSuccess(res, { announcements: [] }, 'No assigned teacher');
  }

  // Audience: 'all', 'parents', or 'specific' + targetStudents includes student
  const announcements = await Announcement.find({
    teacherId: student.assignedTeacher,
    $or: [
      { audience: { $in: ['all', 'parents'] } },
      { audience: 'specific', targetStudents: student._id }
    ]
  }).sort({ createdAt: -1 }).lean();

  return sendSuccess(res, { announcements }, 'OK');
});

/* ── Child Dashboard Stats — live gamification summary for parent ── */
const childDashboardStats = asyncHandler(async (req, res) => {
  const student = await getChildStudent(req);
  const user = await User.findById(student.userId).select('name').lean();

  // All progress for the child
  const allProgress = await Progress.find({ studentId: student._id }).lean();
  const totalSessions = allProgress.length;
  const avgAccuracy = totalSessions
    ? Math.round(allProgress.reduce((s, p) => s + (p.accuracy || 0), 0) / totalSessions)
    : 0;

  // Weekly stats
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weekProgress = allProgress.filter(p => new Date(p.sessionDate) >= weekAgo);
  const weekSessions = weekProgress.length;
  const weekStars = weekProgress.reduce((s, p) => s + (p.starsEarned || 0), 0);
  const weekAccuracy = weekSessions
    ? Math.round(weekProgress.reduce((s, p) => s + (p.accuracy || 0), 0) / weekSessions)
    : 0;

  // Badges count
  const badgesCount = await StudentBadge.countDocuments({ studentId: student._id });

  // Recent badges
  const recentBadges = await StudentBadge.find({ studentId: student._id })
    .populate('badgeId', 'name description badgeType')
    .sort({ earnedAt: -1 })
    .limit(5)
    .lean();

  return sendSuccess(res, {
    studentName: user?.name || 'Your Child',
    totalStars: student.totalStars || 0,
    totalBadges: badgesCount,
    currentLevel: student.currentLevel || 1,
    levelName: student.levelName || 'Beginner',
    streakDays: student.streakDays || 0,
    bestStreak: Math.max(student.bestStreak || 0, student.streakDays || 0),
    avgAccuracy,
    totalSessions,
    weekSessions,
    weekStars,
    weekAccuracy,
    lastActivityDate: student.lastActivityDate,
    recentBadges: recentBadges.map(b => ({
      name: b.badgeId?.name || 'Badge',
      description: b.badgeId?.description || '',
      type: b.badgeId?.badgeType || 'milestone',
      earnedAt: b.earnedAt,
    })),
  }, 'OK');
});

const getNotifications = asyncHandler(async (req, res) => {
  const Notification = require('../models/Notification');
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
      message: `Hi ${req.user.name || 'there'}! Welcome to the Parent Dashboard! ✨ Stay tuned for updates on your child's progress.`,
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
  const Notification = require('../models/Notification');
  const { id } = req.params;
  const notification = await Notification.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    const err = new Error('Notification not found');
    err.statusCode = 404;
    throw err;
  }
  return sendSuccess(res, { notification }, 'Notification marked as read');
});

const dismissBanner = asyncHandler(async (req, res) => {
  const Notification = require('../models/Notification');
  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isBannerDismissed: true, bannerVisibleUntil: new Date() }
  );
  return sendSuccess(res, null, 'Banner dismissed');
});

module.exports = { childProfile, childProgress, childActivities, childFeedback, childBadges, childReports, getMessages, sendMessageToTeacher, getParentAnnouncements, childDashboardStats, getNotifications, markNotificationRead, dismissBanner };


