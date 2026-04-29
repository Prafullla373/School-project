const asyncHandler  = require('../utils/asyncHandler');
const Feedback      = require('../models/Feedback');
const FeedbackReply = require('../models/FeedbackReply');
const StudentBadge  = require('../models/StudentBadge');
const Student       = require('../models/Student');
const Progress      = require('../models/Progress');
const Worksheet     = require('../models/Worksheet');
const Notification  = require('../models/Notification');
const { calculatePerformance, getSuggestedLevel } = require('../services/performanceCalculator.service');

async function notifyTeacherEngagement(feedbackId, studentUserId, title, message, type = 'feedback') {
  const feedback = await Feedback.findById(feedbackId).select('teacherId').lean();
  if (!feedback?.teacherId) return;
  if (String(feedback.teacherId) === String(studentUserId)) return;
  await Notification.create({
    userId: feedback.teacherId,
    title,
    message,
    type
  });
}

// === NEW/UPDATED FEEDBACK ENDPOINTS FROM USER ===

exports.getWorksheetsForFeedback = asyncHandler(async (req, res) => {
  const { studentId } = req.query;
  if (!studentId) return res.status(400).json({ success: false, message: 'studentId required' });
  const student = await Student.findById(studentId).lean();
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  const worksheets = await Worksheet.find({ assignedTo: student._id, isApproved: true })
    .select('title difficultyLevel ageGroup subject thumbnailUrl')
    .sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: worksheets });
});

exports.getPerformancePreview = asyncHandler(async (req, res) => {
  const { progressId } = req.query;
  if (!progressId) return res.status(400).json({ success: false, message: 'progressId required' });
  const progress = await Progress.findById(progressId).populate('activityId', 'estimatedTime title').lean();
  if (!progress) return res.status(404).json({ success: false, message: 'Progress not found' });

  const perf = calculatePerformance({
    correctAnswers: Math.round((progress.accuracy / 100) * (progress.totalQuestions ?? 10)),
    totalQuestions: progress.totalQuestions ?? 10,
    timeTaken:      progress.timeTaken ?? 0,
    estimatedTime:  progress.activityId?.estimatedTime ?? 60,
    attempts:       progress.attemptNumber ?? 1,
    maxAttempts:    3,
    mistakes:       progress.mistakes ?? 0,
  });

  const suggestedNext = getSuggestedLevel(perf.level, perf.score);
  res.json({
    success: true,
    data: {
      ...perf,
      suggestedNextLevel: suggestedNext,
      raw: { accuracy: progress.accuracy, timeTaken: progress.timeTaken, starsEarned: progress.starsEarned, attempts: progress.attemptNumber, activityName: progress.activityId?.title },
    },
  });
});

exports.createFeedback = asyncHandler(async (req, res) => {
  const { studentId, progressId, activityId, worksheetId, assignedWorksheetId, feedbackType, subject, feedbackText, improvementSuggestions, behavioralNotes, cognitiveRating, emojiRating, skillProgress, actionItems, audioUrl, badgeAwarded, autoPerformance, teacherAdjustedLevel, levelAccepted } = req.body;
  const finalLevel = teacherAdjustedLevel ?? autoPerformance?.level ?? null;

  let resolvedActionItems = actionItems ?? [];
  if (assignedWorksheetId) {
    const ws = await Worksheet.findById(assignedWorksheetId).select('title').lean();
    const alreadyHasWS = resolvedActionItems.some(a => a.worksheetId?.toString() === assignedWorksheetId);
    if (!alreadyHasWS && ws) {
      resolvedActionItems = [{ text: `Practice: ${ws.title}`, worksheetId: assignedWorksheetId }, ...resolvedActionItems];
    }
  }

  const feedback = await Feedback.create({
    teacherId: req.user._id, studentId, progressId, activityId, worksheetId, assignedWorksheetId: assignedWorksheetId ?? null, feedbackType: feedbackType ?? 'positive', subject: subject ?? 'General', feedbackText, improvementSuggestions: improvementSuggestions ?? [], behavioralNotes: behavioralNotes ?? '', cognitiveRating: cognitiveRating ?? 3, emojiRating: emojiRating ?? 'okay', skillProgress: skillProgress ?? [], actionItems: resolvedActionItems, audioUrl: audioUrl ?? null, badgeAwarded: badgeAwarded ?? null, autoPerformance: autoPerformance ?? {}, teacherAdjustedLevel: teacherAdjustedLevel ?? null, finalLevel, levelAccepted: levelAccepted ?? false,
  });

  // ── Notify student + parent ──
  const Notification = require('../models/Notification');
  const User = require('../models/User');
  const studentDoc = await Student.findById(studentId).lean();
  if (studentDoc) {
    const stuUser = await User.findById(studentDoc.userId).select('name').lean();
    if (stuUser) {
      await Notification.create({
        userId: stuUser._id,
        title: '📝 New Teacher Feedback',
        message: `Your teacher sent feedback: "${(feedbackText || '').slice(0, 80)}"`,
        type: 'feedback'
      });
    }
    if (studentDoc.parentId) {
      await Notification.create({
        userId: studentDoc.parentId,
        title: '📝 Teacher Feedback for Child',
        message: `Teacher sent feedback for ${stuUser?.name || 'your child'}: "${(feedbackText || '').slice(0, 60)}"`,
        type: 'feedback'
      });
    }
  }

  res.status(201).json({ success: true, data: feedback });
});

exports.adjustLevel = asyncHandler(async (req, res) => {
  const { teacherAdjustedLevel, levelAccepted } = req.body;
  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
  if (teacherAdjustedLevel) feedback.teacherAdjustedLevel = teacherAdjustedLevel;
  feedback.levelAccepted = levelAccepted ?? true;
  feedback.finalLevel = feedback.teacherAdjustedLevel ?? feedback.autoPerformance?.level ?? null;
  await feedback.save();
  res.json({ success: true, data: feedback });
});

exports.getMyFeedback = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  const { filter = 'all', subject, search } = req.query;
  const match = { studentId: student._id };
  if (filter === 'recent') match.createdAt = { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
  if (filter === 'needsImprovement') match.feedbackType = 'needsImprovement';
  if (filter === 'completed') match.feedbackType = 'completed';
  if (filter === 'unread') match.isRead = false;
  if (subject && subject !== 'all') match.subject = subject;

  let feedbacks = await Feedback.find(match).populate('teacherId', 'name profilePhoto').populate('activityId', 'title type').populate('worksheetId', 'title').populate('progressId', 'starsEarned').populate('assignedWorksheetId', 'title difficultyLevel thumbnailUrl _id').sort({ createdAt: -1 }).lean();

  if (search) {
    const q = search.toLowerCase();
    feedbacks = feedbacks.filter(f => f.feedbackText?.toLowerCase().includes(q) || f.activityId?.title?.toLowerCase().includes(q) || f.worksheetId?.title?.toLowerCase().includes(q) || f.assignedWorksheetId?.title?.toLowerCase().includes(q) || f.subject?.toLowerCase().includes(q));
  }

  const ids = feedbacks.map(f => f._id);
  const replyCounts = await FeedbackReply.aggregate([{ $match: { feedbackId: { $in: ids } } }, { $group: { _id: '$feedbackId', count: { $sum: 1 } } }]);
  const replyMap = Object.fromEntries(replyCounts.map(r => [r._id.toString(), r.count]));

  const result = feedbacks.map(f => ({
    _id: f._id, teacherName: f.teacherId?.name ?? 'Teacher', teacherPhoto: f.teacherId?.profilePhoto ?? null, activityName: f.activityId?.title ?? f.worksheetId?.title ?? null, activityType: f.activityId?.type ?? null, starsEarned: f.progressId?.starsEarned ?? 0, feedbackType: f.feedbackType, subject: f.subject, feedbackText: f.feedbackText, improvementSuggestions: f.improvementSuggestions ?? [], behavioralNotes: f.behavioralNotes ?? null, cognitiveRating: f.cognitiveRating ?? 0, emojiRating: f.emojiRating ?? 'okay', skillProgress: f.skillProgress ?? [], actionItems: f.actionItems ?? [], audioUrl: f.audioUrl ?? null, reactions: f.reactions ?? {}, studentReacted: (f.studentReactions ?? []).filter(r => r.userId?.toString() === req.user._id.toString()).map(r => r.reactionType), isUnderstood: f.isUnderstood, isRead: f.isRead, badgeAwarded: f.badgeAwarded ?? null, replyCount: replyMap[f._id.toString()] ?? 0, createdAt: f.createdAt, autoPerformance: f.autoPerformance ?? null, teacherAdjustedLevel: f.teacherAdjustedLevel ?? null, finalLevel: f.finalLevel ?? null, levelAccepted: f.levelAccepted ?? false, assignedWorksheet: f.assignedWorksheetId ? { _id: f.assignedWorksheetId._id, title: f.assignedWorksheetId.title, difficultyLevel: f.assignedWorksheetId.difficultyLevel, thumbnailUrl: f.assignedWorksheetId.thumbnailUrl ?? null } : null,
  }));
  const final = filter === 'replied' ? result.filter(f => f.replyCount > 0) : result;
  res.json({ success: true, data: final });
});

exports.startPracticeFromFeedback = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  const worksheet = await Worksheet.findById(req.params.id).lean();
  if (!worksheet) return res.status(404).json({ success: false, message: 'Worksheet not found' });

  const isApprovedLibrary = worksheet.isApproved === true;
  const isDirectlyAssigned = Array.isArray(worksheet.assignedTo) && worksheet.assignedTo.some((id) => String(id) === String(student._id));
  const hasFeedbackLink = await Feedback.exists({ studentId: student._id, assignedWorksheetId: worksheet._id });
  if (!isApprovedLibrary && !isDirectlyAssigned && !hasFeedbackLink) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }

  res.json({ success: true, data: { worksheetId: worksheet._id, title: worksheet.title } });
});

exports.getLevelHistory = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  if (!student) return res.status(404).json({ success: false, message: 'Not found' });
  const feedbacks = await Feedback.find({ studentId: student._id, finalLevel: { $ne: null } }).select('subject finalLevel autoPerformance.score createdAt').sort({ createdAt: 1 }).lean();
  const bySubject = {};
  feedbacks.forEach(f => {
    const sub = f.subject ?? 'General';
    if (!bySubject[sub]) bySubject[sub] = [];
    bySubject[sub].push({ level: f.finalLevel, score: f.autoPerformance?.score ?? 0, date: f.createdAt });
  });
  const history = Object.entries(bySubject).map(([subject, entries]) => {
    const first = entries[0];
    const last = entries[entries.length - 1];
    const LEVEL_NUM = { beginner: 1, medium: 2, advanced: 3 };
    const improved = LEVEL_NUM[last.level] > LEVEL_NUM[first.level];
    return { subject, entries, firstLevel: first.level, lastLevel: last.level, improved };
  });
  res.json({ success: true, data: history });
});

// === EXTENDED ENDPOINTS ===
exports.getStudentSummary = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id })
    .populate('assignedTeacher', 'name profilePhoto')
    .lean();
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  // ── date range: current month ────────────────────────────────────────────
  const now        = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const [
    total,
    unread,
    positive,
    needsImprovement,
    understood,
    repliedCount,
    ratingAgg,
    monthlyTotal,
    monthlyUnderstood,
    monthlyReplied,
    monthlyPositive,
    monthlyRatingAgg,
    badgesCount,
  ] = await Promise.all([
    // all-time counts
    Feedback.countDocuments({ studentId: student._id }),
    Feedback.countDocuments({ studentId: student._id, isRead: false }),
    Feedback.countDocuments({ studentId: student._id, feedbackType: 'positive' }),
    Feedback.countDocuments({ studentId: student._id, feedbackType: 'needsImprovement' }),
    Feedback.countDocuments({ studentId: student._id, isUnderstood: true }),

    // how many feedbacks have at least one student reply (for "replied" count)
    FeedbackReply.distinct('feedbackId', {
      feedbackId: { $in: await Feedback.find({ studentId: student._id }).distinct('_id') },
      senderId: req.user._id,
    }).then(ids => ids.length).catch(() => 0), // Default to 0 if model structure varies

    // all-time avg rating
    Feedback.aggregate([
      { $match: { studentId: student._id } },
      { $group: { _id: null, avg: { $avg: '$cognitiveRating' } } },
    ]),

    // ── this month only (for progress calculation) ────────────────────────
    Feedback.countDocuments({
      studentId: student._id,
      createdAt: { $gte: monthStart, $lte: monthEnd },
    }),
    Feedback.countDocuments({
      studentId: student._id,
      isUnderstood: true,
      createdAt: { $gte: monthStart, $lte: monthEnd },
    }),

    // monthly replies: feedbacks this month that student replied to
    FeedbackReply.distinct('feedbackId', {
      feedbackId: {
        $in: await Feedback.find({
          studentId: student._id,
          createdAt: { $gte: monthStart, $lte: monthEnd },
        }).distinct('_id'),
      },
      senderId: req.user._id,
    }).then(ids => ids.length).catch(() => 0),

    Feedback.countDocuments({
      studentId: student._id,
      feedbackType: { $in: ['positive', 'excellent', 'completed'] },
      createdAt: { $gte: monthStart, $lte: monthEnd },
    }),
    Feedback.aggregate([
      {
        $match: {
          studentId: student._id,
          createdAt: { $gte: monthStart, $lte: monthEnd },
        },
      },
      { $group: { _id: null, avg: { $avg: '$cognitiveRating' } } },
    ]),

    // badges earned this month
    StudentBadge ? StudentBadge.countDocuments({
      studentId: student._id,
      earnedAt:  { $gte: monthStart, $lte: monthEnd },
    }).catch(() => 0) : 0,
  ]);

  const avgRating        = ratingAgg[0]?.avg ? Math.round(ratingAgg[0].avg * 10) / 10 : 0;
  const monthlyAvgRating = monthlyRatingAgg[0]?.avg ?? 0;

  // ── Monthly Progress Formula ─────────────────────────────────────────────
  // score = (understood% × 0.40) + (replied% × 0.20) + (positive% × 0.25) + (avgRating/5 × 0.15)
  let monthlyProgress = 0;
  let progressBreakdown = null;

  if (monthlyTotal > 0) {
    const s1 = (monthlyUnderstood / monthlyTotal) * 100;  // 0–100
    const s2 = (monthlyReplied    / monthlyTotal) * 100;  // 0–100
    const s3 = (monthlyPositive   / monthlyTotal) * 100;  // 0–100
    const s4 = (monthlyAvgRating  / 5)            * 100;  // 0–100

    monthlyProgress = Math.round(s1 * 0.40 + s2 * 0.20 + s3 * 0.25 + s4 * 0.15);

    progressBreakdown = {
      understood:    Math.round(s1 * 0.40),
      replied:       Math.round(s2 * 0.20),
      positive:      Math.round(s3 * 0.25),
      rating:        Math.round(s4 * 0.15),
    };
  }

  const progressLabel =
    monthlyProgress >= 71 ? '🟢 Doing Great!'
  : monthlyProgress >= 41 ? '🟡 Making Progress'
  : '🔴 Just Starting';

  res.json({
    success: true,
    data: {
      teacherName: student.assignedTeacher?.name ?? 'Your Teacher',
      teacherPhoto: student.assignedTeacher?.profilePhoto ?? null,
      total, unread, positive, needsImprovement, understood,
      replied:    repliedCount,
      avgRating,
      badges:     badgesCount,
      monthlyTotal, monthlyUnderstood, monthlyReplied, monthlyPositive,
      monthlyAvgRating: Math.round(monthlyAvgRating * 10) / 10,
      monthlyProgress, progressLabel, progressBreakdown,
    },
  });
});
exports.getReplies = asyncHandler(async(req, res) => res.json({ success: true, data: [] }));
exports.studentReply = asyncHandler(async(req, res) => {
  const { id } = req.params;
  const { replyText } = req.body;
  if (!replyText || !String(replyText).trim()) {
    return res.status(400).json({ success: false, message: 'replyText is required' });
  }

  const feedback = await Feedback.findById(id).select('studentId teacherId').lean();
  if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });

  const student = await Student.findOne({ userId: req.user._id }).select('_id').lean();
  if (!student || String(student._id) !== String(feedback.studentId)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }

  const reply = await FeedbackReply.create({
    feedbackId: id,
    senderId: req.user._id,
    replyText: String(replyText).trim()
  });

  await notifyTeacherEngagement(
    id,
    req.user._id,
    'Student Replied to Feedback 💬',
    `${req.user.name || 'Student'} replied: "${String(replyText).trim().slice(0, 80)}"`,
    'feedback'
  );

  return res.json({ success: true, data: reply });
});
exports.markRead = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).select('_id').lean();
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  const updated = await Feedback.findOneAndUpdate(
    { _id: req.params.id, studentId: student._id },
    { isRead: true },
    { new: true }
  ).lean();
  if (!updated) return res.status(404).json({ success: false, message: 'Feedback not found' });
  if (updated) {
    await notifyTeacherEngagement(
      req.params.id,
      req.user._id,
      'Student Read Feedback ✅',
      `${req.user.name || 'Student'} has read your feedback.`,
      'feedback'
    );
  }
  res.json({ success: true });
});
exports.markUnderstood = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).select('_id').lean();
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  const updated = await Feedback.findOneAndUpdate(
    { _id: req.params.id, studentId: student._id },
    { isUnderstood: true },
    { new: true }
  ).lean();
  if (!updated) return res.status(404).json({ success: false, message: 'Feedback not found' });
  if (updated) {
    await notifyTeacherEngagement(
      req.params.id,
      req.user._id,
      'Student Marked Feedback Understood 👍',
      `${req.user.name || 'Student'} marked your feedback as understood.`,
      'feedback'
    );
  }
  res.json({ success: true });
});
exports.addReaction = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reaction } = req.body;

  const student = await Student.findOne({ userId: req.user._id }).select('_id').lean();
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  const feedback = await Feedback.findOne({ _id: id, studentId: student._id });
  if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
  
  if (!feedback.reactions) feedback.reactions = { thumbsUp: 0, smile: 0, star: 0, heart: 0 };
  if (!feedback.studentReactions) feedback.studentReactions = [];

  const existingIndex = feedback.studentReactions.findIndex(r => r.userId.toString() === req.user._id.toString() && r.reactionType === reaction);

  if (existingIndex !== -1) {
    feedback.studentReactions.splice(existingIndex, 1);
    feedback.reactions[reaction] = Math.max(0, (feedback.reactions[reaction] || 1) - 1);
  } else {
    feedback.studentReactions.push({ userId: req.user._id, reactionType: reaction });
    feedback.reactions[reaction] = (feedback.reactions[reaction] || 0) + 1;
  }
  
  feedback.markModified('reactions');
  await feedback.save();

  await notifyTeacherEngagement(
    id,
    req.user._id,
    'Student Reacted to Feedback ❤️',
    `${req.user.name || 'Student'} reacted with ${reaction} on your feedback.`,
    'feedback'
  );
  
  res.json({ success: true });
});
exports.getTeacherThread = asyncHandler(async(req, res) => res.json({ success: true, data: [] }));
exports.getTeacherReplies = asyncHandler(async(req, res) => res.json({ success: true, data: [] }));
exports.teacherReply = asyncHandler(async(req, res) => res.json({ success: true, data: {} }));
