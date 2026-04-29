const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Activity = require('../models/Activity');
const Worksheet = require('../models/Worksheet');
const ActivityAssignment = require('../models/ActivityAssignment');
const Progress = require('../models/Progress');
const Notification = require('../models/Notification');
const Feedback = require('../models/Feedback');
const PlannerEvent = require('../models/PlannerEvent');
const Attendance = require('../models/Attendance');
const ParentMessage = require('../models/ParentMessage');
const StudentBadge = require('../models/StudentBadge');
const Announcement = require('../models/Announcement');
const bcrypt = require('bcryptjs');

const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { cloudinary } = require('../config/cloudinary');
const { sanitizeFilename } = require('../middleware/upload');

const getStudents = asyncHandler(async (req, res) => {
  const students = await Student.find({ assignedTeacher: req.user._id })
    .sort({ createdAt: -1 })
    .populate({ path: 'userId', select: 'name email profilePhoto' })
    .lean();
  return sendSuccess(res, { students }, 'OK');
});

const registerStudent = asyncHandler(async (req, res) => {
  const { name, email, password, age, ageGroup, diagnosis = [], parentId = null, cognitiveLevel, notes } =
    req.body;

  const exists = await User.findOne({ email }).lean();
  if (exists) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({ name, email, password, role: 'student' });

  const student = await Student.create({
    userId: user._id,
    age,
    ageGroup,
    diagnosis,
    parentId,
    assignedTeacher: req.user._id,
    cognitiveLevel: cognitiveLevel || 'beginner',
    notes: notes || ''
  });

  await Notification.create({
    userId: req.user._id,
    title: 'New Student Joined! ðŸŽ’',
    message: `${user.name} has been added to your roster.`,
    type: 'system'
  });

  return sendSuccess(res, { user: { _id: user._id, name: user.name, email: user.email, role: user.role }, student }, 'Student registered', 201);
});

const updateStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { age, ageGroup, diagnosis, cognitiveLevel, notes } = req.body;

  const student = await Student.findById(id);
  if (!student) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }

  if (String(student.assignedTeacher) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  if (age !== undefined) student.age = age;
  if (ageGroup !== undefined) student.ageGroup = ageGroup;
  if (diagnosis !== undefined) student.diagnosis = diagnosis;
  if (cognitiveLevel !== undefined) student.cognitiveLevel = cognitiveLevel;
  if (notes !== undefined) student.notes = notes;

  await student.save();

  return sendSuccess(res, { student }, 'Student updated successfully');
});

const linkParent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { parentId } = req.body;

  const student = await Student.findById(id);
  if (!student) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(student.assignedTeacher) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  const parent = await User.findById(parentId).lean();
  if (!parent || parent.role !== 'parent') {
    const err = new Error('Parent user not found');
    err.statusCode = 404;
    throw err;
  }

  student.parentId = parent._id;
  await student.save();
  await Notification.create({
    userId: req.user._id,
    title: 'Parent Linked ðŸ‘¨â€ðŸ‘©â€ðŸ‘§',
    message: `${parent.name} was successfully linked to ${student.userId?.name || 'a student'}.`,
    type: 'system'
  });
  
  return sendSuccess(res, { student }, 'Parent linked');
});

const getActivities = asyncHandler(async (req, res) => {
  const items = await Activity.find({ $or: [{ createdBy: req.user._id }, { isApproved: true }] }).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { activities: items }, 'OK');
});

const createActivity = asyncHandler(async (req, res) => {
  const created = await Activity.create({
    ...req.body,
    createdBy: req.user._id
  });
  return sendSuccess(res, { activity: created }, 'Activity created', 201);
});

const updateActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    const err = new Error('Activity not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(activity.createdBy) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  Object.assign(activity, req.body);
  await activity.save();
  return sendSuccess(res, { activity }, 'Activity updated');
});

const deleteActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    const err = new Error('Activity not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(activity.createdBy) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
  await activity.deleteOne();
  return sendSuccess(res, null, 'Activity deleted successfully');
});

const uploadWorksheet = asyncHandler(async (req, res) => {
  if (!req.file) {
    const err = new Error('Missing file upload');
    err.statusCode = 400;
    throw err;
  }

  const {
    title,
    description = '',
    fileType,
    ageGroup,
    difficultyLevel,
    weeklyAssignment = false,
    monthlyAssignment = false
  } = req.body;

  const enabled = !!process.env.CLOUDINARY_CLOUD_NAME;
  if (!enabled) {
    const err = new Error('Cloudinary is not configured');
    err.statusCode = 500;
    throw err;
  }

  const filename = sanitizeFilename(req.file.originalname);
  const b64 = req.file.buffer.toString('base64');
  const dataUri = `data:${req.file.mimetype};base64,${b64}`;

  const uploadRes = await cloudinary.uploader.upload(dataUri, {
    folder: 'special-ed-platform/worksheets',
    public_id: filename.replace(/\.[^.]+$/, ''),
    resource_type: 'auto'
  });

  const worksheet = await Worksheet.create({
    title,
    description: req.body.description || '',
    uploadedBy: req.user._id,
    fileType: req.file.mimetype,
    fileUrl: uploadRes.secure_url,
    thumbnailUrl: uploadRes.secure_url,
    ageGroup,
    category: req.body.category || 'Cognitive Skills (Matching & Sorting)',
    difficultyLevel,
    weeklyAssignment: String(weeklyAssignment) === 'true' || weeklyAssignment === true,
    monthlyAssignment: String(monthlyAssignment) === 'true' || monthlyAssignment === true
  });

  try {
    const teacherStudents = await Student.find({ assignedTeacher: req.user._id }).populate('parentId', '_id').lean();
    const notifications = [];
    const catName = req.body.category || 'General';

    for (const stu of teacherStudents) {
      notifications.push({
        userId: stu.userId,
        title: '📄 New Worksheet Added',
        message: `Your teacher added a new worksheet "${title}" in ${catName}. Check it out!`,
        type: 'worksheet'
      });
      if (stu.parentId && stu.parentId._id) {
        notifications.push({
          userId: stu.parentId._id,
          title: '📄 New Worksheet for Your Child',
          message: `A new worksheet "${title}" has been added in the ${catName} category.`,
          type: 'worksheet'
        });
      }
    }
    if (notifications.length > 0) await Notification.insertManyWithBanner(notifications);
  } catch (notifErr) {
    console.error('Notification send error:', notifErr.message);
  }

  return sendSuccess(res, { worksheet }, 'Worksheet uploaded', 201);
});

const getWorksheets = asyncHandler(async (req, res) => {
  const items = await Worksheet.find({ $or: [{ uploadedBy: req.user._id }, { isApproved: true }] })
    .populate({ path: 'uploadedBy', select: 'name' })
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, { worksheets: items }, 'OK');
});

const deleteWorksheet = asyncHandler(async (req, res) => {
  const ws = await Worksheet.findById(req.params.id);
  if (!ws) { const err = new Error('Worksheet not found'); err.statusCode = 404; throw err; }
  
  await Worksheet.deleteOne({ _id: ws._id });
  return sendSuccess(res, null, 'Worksheet deleted');
});

const updateWorksheet = asyncHandler(async (req, res) => {
  const ws = await Worksheet.findById(req.params.id);
  if (!ws) { 
    const err = new Error('Worksheet not found'); 
    err.statusCode = 404; 
    throw err; 
  }
  
  const { title, description, category, difficultyLevel, ageGroup } = req.body;
  if(title !== undefined) ws.title = title;
  if(description !== undefined) ws.description = description;
  if(category !== undefined) ws.category = category;
  if(difficultyLevel !== undefined) ws.difficultyLevel = difficultyLevel;
  if(ageGroup !== undefined) ws.ageGroup = ageGroup;

  await ws.save();
  return sendSuccess(res, { worksheet: ws }, 'Worksheet updated successfully');
});

const createAssignment = asyncHandler(async (req, res) => {
  const { studentIds, activityIds, dueDate = null, priority = 'normal', notes = '' } = req.body;

  // Resolve whether the submitted IDs are Activities or Worksheets
  const activities = await Activity.find({ _id: { $in: activityIds } }).lean();
  const worksheets = await Worksheet.find({ _id: { $in: activityIds } }).lean();

  if (activities.length + worksheets.length !== activityIds.length) {
    const err = new Error('One or more resources not found or not approved');
    err.statusCode = 400;
    throw err;
  }

  // Ensure all students belong to the teacher
  const students = await Student.find({ _id: { $in: studentIds }, assignedTeacher: req.user._id }).lean();
  if (students.length !== studentIds.length) {
    const err = new Error('One or more students not found or forbidden');
    err.statusCode = 403;
    throw err;
  }

  // Deep map multiple students to multiple assignments
  const payload = [];
  students.forEach(s => {
    activities.forEach(a => {
      payload.push({ studentId: s._id, activityId: a._id, assignedBy: req.user._id, dueDate, priority, notes });
    });
    worksheets.forEach(w => {
      payload.push({ studentId: s._id, worksheetId: w._id, assignedBy: req.user._id, dueDate, priority, notes });
    });
  });

  const assignments = await ActivityAssignment.insertMany(payload);

  // Directly append target students to the Worksheet schema for native library syncing
  if (worksheets.length > 0) {
    await Worksheet.updateMany(
      { _id: { $in: worksheets.map(w => w._id) } },
      { $addToSet: { assignedTo: { $each: studentIds } } }
    );
  }

  // ── Generate notifications for each student + parent ──
  const notifs = [];
  const activityNames = activities.map(a => a.title).join(', ');
  const worksheetNames = worksheets.map(w => w.title).join(', ');
  const itemNames = [activityNames, worksheetNames].filter(Boolean).join(', ');

  for (const s of students) {
    // Notification for student
    notifs.push({
      userId: s.userId,
      title: '🎯 New Assignment!',
      message: `Your teacher assigned: ${itemNames}${dueDate ? ` (due ${new Date(dueDate).toLocaleDateString()})` : ''}`,
      type: 'assignment'
    });
    // Notification for parent (if linked)
    if (s.parentId) {
      const stuUser = await User.findById(s.userId).select('name').lean();
      notifs.push({
        userId: s.parentId,
        title: '📋 New Assignment for Child',
        message: `${stuUser?.name || 'Your child'} was assigned: ${itemNames}`,
        type: 'assignment'
      });
    }
  }
  if (notifs.length > 0) await Notification.insertManyWithBanner(notifs);

  return sendSuccess(res, { count: assignments.length }, 'Assignments created successfully', 201);
});

const getAssignments = asyncHandler(async (req, res) => {
  const items = await ActivityAssignment.find({ assignedBy: req.user._id })
    .sort({ isCompleted: 1, assignedAt: -1 })
    .populate({ path: 'studentId', select: 'age ageGroup currentLevel parentId assignedTeacher userId totalStars streakDays bestStreak lastActivityDate totalBadges levelName', populate: { path: 'userId', select: 'name email profilePhoto' } })
    .populate({ path: 'activityId', select: 'title type difficultyLevel estimatedTime cognitiveSkills' })
    .populate({ path: 'worksheetId', select: 'title category difficultyLevel ageGroup description' })
    .lean();
  return sendSuccess(res, { assignments: items }, 'OK');
});

const getProgressByStudent = asyncHandler(async (req, res) => {
  const studentId = req.params.studentId;
  const student = await Student.findById(studentId).lean();
  if (!student) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(student.assignedTeacher) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  const progress = await Progress.find({
    studentId,
    ...COMPLETED_PROGRESS_MATCH
  })
    .sort({ sessionDate: -1 })
    .limit(200)
    .lean();
  return sendSuccess(res, { progress }, 'OK');
});

/* â”€â”€ Get ALL progress for teacher's students (for dashboard) â”€â”€ */
const getAllProgress = asyncHandler(async (req, res) => {
  const studentDocs = await Student.find({ assignedTeacher: req.user._id }).select('_id userId').lean();
  const sIds = studentDocs.map(s => s._id);
  const progress = await Progress.find({
    studentId: { $in: sIds },
    ...COMPLETED_PROGRESS_MATCH
  })
    .sort({ sessionDate: -1 })
    .limit(500)
    .populate({ path: 'studentId', select: 'userId currentLevel', populate: { path: 'userId', select: 'name profilePhoto' } })
    .populate({ path: 'activityId', select: 'title type cognitiveSkills' })
    .lean();
  return sendSuccess(res, { progress }, 'OK');
});

const createFeedback = asyncHandler(async (req, res) => {
  const { studentId, progressId, feedbackText, improvementSuggestions, cognitiveRating, behavioralNotes } = req.body;

  const student = await Student.findById(studentId).lean();
  if (!student) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(student.assignedTeacher) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  if (progressId) {
    const progress = await Progress.findById(progressId).lean();
    if (!progress || String(progress.studentId) !== String(studentId)) {
      const err = new Error('Progress record not found or mismatch');
      err.statusCode = 404;
      throw err;
    }
  }

  const payload = { teacherId: req.user._id, studentId, feedbackText };
  if (progressId) payload.progressId = progressId;
  if (improvementSuggestions) payload.improvementSuggestions = Array.isArray(improvementSuggestions) ? improvementSuggestions : [improvementSuggestions];
  if (cognitiveRating) payload.cognitiveRating = cognitiveRating;
  if (behavioralNotes) payload.behavioralNotes = behavioralNotes;
  const feedback = await Feedback.create(payload);

  if (progressId) {
    await Progress.updateOne({ _id: progressId }, { $set: { teacherReviewed: true } });
  }

  // Create notifications
  const studentUser = await User.findById(student.userId).lean();
  if (studentUser) {
    await Notification.create({
      userId: studentUser._id,
      title: 'New Teacher Feedback ðŸ“',
      message: `Your teacher ${req.user.name} has posted new feedback for you.`,
      type: 'feedback'
    });
  }

  if (student.parentId) {
    await Notification.create({
      userId: student.parentId,
      title: 'New Feedback for Child ðŸ“',
      message: `Teacher ${req.user.name} has posted feedback for ${studentUser?.name || 'your child'}.`,
      type: 'feedback'
    });
  }

  return sendSuccess(res, { feedback }, 'Feedback created and notifications sent', 201);
});

const getFeedbackByStudent = asyncHandler(async (req, res) => {
  const studentId = req.params.studentId;
  const student = await Student.findById(studentId).lean();
  if (!student) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(student.assignedTeacher) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  const feedback = await Feedback.find({ studentId }).sort({ createdAt: -1 }).limit(200).lean();
  return sendSuccess(res, { feedback }, 'OK');
});

const analyticsByStudent = asyncHandler(async (req, res) => {
  const studentId = req.params.studentId;
  const student = await Student.findById(studentId).lean();
  if (!student) {
    const err = new Error('Student not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(student.assignedTeacher) !== String(req.user._id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }

  const rows = await Progress.find({ studentId }).sort({ sessionDate: -1 }).limit(500).lean();
  const last30 = rows.filter((r) => r.sessionDate >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));

  const avg = (arr, key) =>
    arr.length ? Math.round((arr.reduce((s, x) => s + (x[key] || 0), 0) / arr.length) * 10) / 10 : 0;

  return sendSuccess(
    res,
    {
      totalSessions: rows.length,
      last30Days: {
        sessions: last30.length,
        avgAccuracy: avg(last30, 'accuracy'),
        avgCompletionRate: avg(last30, 'completionRate'),
        avgTimeTaken: avg(last30, 'timeTaken')
      }
    },
    'OK'
  );
});

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   TEACHER PROFILE â€” completely separate from student/auth profile
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

const getTeacherProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const teacher = await Teacher.findOne({ userId: req.user._id }).lean();

  // Count students assigned to this teacher
  const studentCount = await Student.countDocuments({ assignedTeacher: req.user._id });

  return sendSuccess(res, {
    profile: {
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile || '',
      gender: user.gender || '',
      dob: user.dob || null,
      profilePhoto: user.profilePhoto || '',
      role: user.role,
      createdAt: user.createdAt,
      // Teacher-specific fields
      employeeId: teacher?.employeeId || '',
      schoolName: teacher?.schoolName || '',
      // Stats
      studentCount,
    }
  }, 'Teacher profile fetched');
});

const updateTeacherProfile = asyncHandler(async (req, res) => {
  const { name, mobile, gender, dob, employeeId, schoolName } = req.body;

  // Update User fields
  const userUpdates = {};
  if (name !== undefined) userUpdates.name = name.trim();
  if (mobile !== undefined) userUpdates.mobile = mobile.trim();
  if (gender !== undefined) userUpdates.gender = gender.toLowerCase();
  if (dob !== undefined) userUpdates.dob = dob;

  if (Object.keys(userUpdates).length > 0) {
    await User.findByIdAndUpdate(req.user._id, { $set: userUpdates }, { runValidators: true });
  }

  // Update Teacher fields
  const teacherUpdates = {};
  if (employeeId !== undefined) teacherUpdates.employeeId = employeeId.trim();
  if (schoolName !== undefined) teacherUpdates.schoolName = schoolName.trim();

  if (Object.keys(teacherUpdates).length > 0) {
    await Teacher.findOneAndUpdate(
      { userId: req.user._id },
      { $set: teacherUpdates },
      { upsert: true, runValidators: true }
    );
  }

  // Return updated combined profile
  const user = await User.findById(req.user._id).lean();
  const teacher = await Teacher.findOne({ userId: req.user._id }).lean();
  const studentCount = await Student.countDocuments({ assignedTeacher: req.user._id });

  return sendSuccess(res, {
    profile: {
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile || '',
      gender: user.gender || '',
      dob: user.dob || null,
      profilePhoto: user.profilePhoto || '',
      role: user.role,
      createdAt: user.createdAt,
      employeeId: teacher?.employeeId || '',
      schoolName: teacher?.schoolName || '',
      studentCount,
    }
  }, 'Profile updated successfully');
});

const updateTeacherPhoto = asyncHandler(async (req, res) => {
  const { photo } = req.body;
  if (!photo || typeof photo !== 'string') {
    const err = new Error('Photo data is required');
    err.statusCode = 400;
    throw err;
  }
  if (!photo.startsWith('data:image/')) {
    const err = new Error('Invalid image format');
    err.statusCode = 400;
    throw err;
  }
  if (photo.length > 2 * 1024 * 1024 * 1.37) {
    const err = new Error('Image too large. Max 2MB');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { profilePhoto: photo },
    { new: true }
  ).lean();

  return sendSuccess(res, { profilePhoto: user.profilePhoto }, 'Photo updated');
});

const changeTeacherPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    const err = new Error('Old and new passwords are required');
    err.statusCode = 400;
    throw err;
  }
  if (newPassword.length < 8) {
    const err = new Error('New password must be at least 8 characters');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await user.comparePassword(oldPassword);
  if (!isMatch) {
    const err = new Error('Current password is incorrect');
    err.statusCode = 401;
    throw err;
  }

  user.password = newPassword;
  await user.save();

  return sendSuccess(res, {}, 'Password changed successfully');
});

const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return sendSuccess(res, { notifications }, 'OK');
});

const markNotificationRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true }
  );
  return sendSuccess(res, null, 'Notification dismissed');
});

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user._id, isRead: false },
    { isRead: true }
  );
  return sendSuccess(res, null, 'All notifications dismissed');
});

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   PLANNER / SCHEDULE â€” CRUD
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

const getPlannerEvents = asyncHandler(async (req, res) => {
  const items = await PlannerEvent.find({ teacherId: req.user._id })
    .sort({ date: 1 })
    .populate({ path: 'studentId', select: 'userId age', populate: { path: 'userId', select: 'name' } })
    .lean();
  return sendSuccess(res, { events: items }, 'OK');
});

const createPlannerEvent = asyncHandler(async (req, res) => {
  const { type, title, description, date, endDate, time, color, priority, status, studentId, dayOfWeek, recurring } = req.body;
  if (!type || !title || !date) {
    const err = new Error('type, title and date are required');
    err.statusCode = 400;
    throw err;
  }
  const ev = await PlannerEvent.create({
    teacherId: req.user._id,
    type, title, description: description || '', date, endDate: endDate || null,
    time: time || '', color: color || '#d97706', priority: priority || 'medium',
    status: status || 'pending', studentId: studentId || null,
    dayOfWeek: dayOfWeek || '', recurring: recurring || false,
  });
  return sendSuccess(res, { event: ev }, 'Planner event created', 201);
});

const updatePlannerEvent = asyncHandler(async (req, res) => {
  const ev = await PlannerEvent.findById(req.params.id);
  if (!ev) { const err = new Error('Not found'); err.statusCode = 404; throw err; }
  if (String(ev.teacherId) !== String(req.user._id)) { const err = new Error('Forbidden'); err.statusCode = 403; throw err; }
  const allowed = ['title', 'description', 'date', 'endDate', 'time', 'color', 'priority', 'status', 'studentId', 'dayOfWeek', 'recurring', 'type'];
  allowed.forEach(k => { if (req.body[k] !== undefined) ev[k] = req.body[k]; });
  await ev.save();
  return sendSuccess(res, { event: ev }, 'Updated');
});

const deletePlannerEvent = asyncHandler(async (req, res) => {
  const ev = await PlannerEvent.findById(req.params.id);
  if (!ev) { const err = new Error('Not found'); err.statusCode = 404; throw err; }
  if (String(ev.teacherId) !== String(req.user._id)) { const err = new Error('Forbidden'); err.statusCode = 403; throw err; }
  await PlannerEvent.deleteOne({ _id: ev._id });
  return sendSuccess(res, null, 'Deleted');
});
/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   DASHBOARD ANALYTICS â€” heavy aggregate endpoint
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const MoodLog = require('../models/MoodLog');
const COMPLETED_PROGRESS_MATCH = {
  $or: [
    { completionRate: { $gte: 100 } },
    { starsEarned: { $gt: 0 } },
    { teacherReviewed: true }
  ]
};

const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const tid = req.user._id;
  const studentDocs = await Student.find({ assignedTeacher: tid })
    .populate({ path: 'userId', select: 'name email profilePhoto' })
    .lean();
  const sIds = studentDocs.map(s => s._id);
  const now = new Date();
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // 1. Weekly stars grouped by day-of-week
  const weeklyStars = await Progress.aggregate([
    { $match: { studentId: { $in: sIds }, ...COMPLETED_PROGRESS_MATCH, sessionDate: { $gte: weekAgo } } },
    { $group: { _id: { $dayOfWeek: '$sessionDate' }, stars: { $sum: '$starsEarned' }, count: { $sum: 1 }, avgAcc: { $avg: '$accuracy' } } },
    { $sort: { _id: 1 } },
  ]);

  // 2. Skill averages
  const skillAvg = await Progress.aggregate([
    { $match: { studentId: { $in: sIds }, ...COMPLETED_PROGRESS_MATCH } },
    { $group: { _id: '$cognitiveSkillPracticed', avg: { $avg: '$accuracy' }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 8 },
  ]);

  // 3. Level distribution
  const levelDist = await Student.aggregate([
    { $match: { _id: { $in: sIds } } },
    { $group: { _id: '$currentLevel', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  // 4. Activity type breakdown (last 30 days)
  const thirtyAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const actTypes = await Progress.aggregate([
    { $match: { studentId: { $in: sIds }, ...COMPLETED_PROGRESS_MATCH, sessionDate: { $gte: thirtyAgo }, activityId: { $ne: null } } },
    { $lookup: { from: 'activities', localField: 'activityId', foreignField: '_id', as: 'act' } },
    { $unwind: '$act' },
    { $group: { _id: '$act.type', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  // 5. Active students today
  const activeToday = await Progress.distinct('studentId', {
    studentId: { $in: sIds },
    ...COMPLETED_PROGRESS_MATCH,
    sessionDate: { $gte: todayStart },
  });

  // 6. Pending feedback disabled by design
  const pendingFb = [];

  // 7. Class mood (today)
  const moodSummary = await MoodLog.aggregate([
    { $match: { studentId: { $in: sIds }, loggedAt: { $gte: todayStart } } },
    { $group: { _id: '$mood', count: { $sum: 1 } } },
  ]);

  // 8. Recent activity feed (last 20)
  const feed = await Progress.find({ studentId: { $in: sIds }, ...COMPLETED_PROGRESS_MATCH })
    .sort({ sessionDate: -1 })
    .limit(20)
    .populate({ path: 'studentId', select: 'userId', populate: { path: 'userId', select: 'name profilePhoto' } })
    .populate({ path: 'activityId', select: 'title type' })
    .lean();

  // 9. Per-student mood (today)
  const studentMoods = await MoodLog.find({
    studentId: { $in: sIds },
    loggedAt: { $gte: todayStart },
  }).sort({ loggedAt: -1 }).lean();
  const moodByStudent = {};
  studentMoods.forEach(m => { if (!moodByStudent[String(m.studentId)]) moodByStudent[String(m.studentId)] = m.mood; });

  // 10. Per-student summary
  const perStudent = studentDocs.map(s => {
    const prog = feed.filter(f => String(f.studentId?._id) === String(s._id));
    const avgAcc = prog.length ? Math.round(prog.reduce((x, p) => x + p.accuracy, 0) / prog.length) : 0;
    return {
      _id: s._id,
      name: s.userId?.name || 'Student',
      photo: s.userId?.profilePhoto || '',
      level: s.currentLevel,
      levelName: s.levelName,
      stars: s.totalStars,
      streak: s.streakDays,
      avgAccuracy: avgAcc,
      lastActive: s.lastActivityDate,
      diagnosis: s.diagnosis,
      mood: moodByStudent[String(s._id)] || null,
    };
  });

  const classTotals = await Progress.aggregate([
    { $match: { studentId: { $in: sIds }, ...COMPLETED_PROGRESS_MATCH } },
    { $group: { _id: null, totalSessions: { $sum: 1 }, avgAccuracy: { $avg: '$accuracy' } } }
  ]);
  const totalSessions = classTotals[0]?.totalSessions || 0;
  const classAvgAccuracy = classTotals[0]?.avgAccuracy ? Math.round(classTotals[0].avgAccuracy) : 0;

  // Build weekly array (Sun=1 â†’ Sat=7 from Mongo, mapped to Mon-Sun display)
  const weekArr = [0, 0, 0, 0, 0, 0, 0];
  weeklyStars.forEach(w => {
    const idx = w._id === 1 ? 6 : w._id - 2; // Mon=0..Sun=6
    if (idx >= 0 && idx < 7) weekArr[idx] = Math.round(w.avgAcc || 0);
  });

  return sendSuccess(res, {
    totalStudents: studentDocs.length,
    totalSessions,
    classAvgAccuracy,
    activeToday: activeToday.length,
    weeklyAccuracy: weekArr,
    skillBreakdown: skillAvg.map(s => ({ skill: s._id, avg: Math.round(s.avg), count: s.count })),
    levelDistribution: levelDist.map(l => ({ level: l._id, count: l.count })),
    activityTypes: actTypes.map(a => ({ type: a._id, count: a.count })),
    pendingFeedback: [],
    moodSummary: { sad: 0, meh: 0, okay: 0, good: 0, happy: 0, ...Object.fromEntries(moodSummary.map(m => [m._id, m.count])) },
    recentFeed: feed.slice(0, 8).map(f => ({
      student: f.studentId?.userId?.name || 'Student',
      photo: f.studentId?.userId?.profilePhoto || '',
      activity: f.activityId?.title || 'Activity',
      type: f.activityId?.type || '',
      accuracy: f.accuracy,
      stars: f.starsEarned,
      time: f.sessionDate,
    })),
    students: perStudent,
  }, 'Dashboard analytics');
});

function toYmd(date) {
  const d = new Date(date);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

// â”€â”€ Attendance â”€â”€
const getDailyAttendance = asyncHandler(async (req, res) => {
  const { date } = req.query; // Expect YYYY-MM-DD
  if (!date) {
    const err = new Error('Date is required'); err.statusCode = 400; throw err;
  }
  const records = await Attendance.find({ teacherId: req.user._id, date }).lean();
  return sendSuccess(res, { records }, 'Daily attendance fetched');
});

const markAttendance = asyncHandler(async (req, res) => {
  const { date, records } = req.body;
  if (!date || !Array.isArray(records)) {
    const err = new Error('Invalid request format'); err.statusCode = 400; throw err;
  }

  const bulkOps = records.map(r => ({
    updateOne: {
      filter: { studentId: r.studentId, date },
      update: { $set: { teacherId: req.user._id, status: r.status, remarks: r.remarks || '' } },
      upsert: true
    }
  }));

  if (bulkOps.length > 0) {
    await Attendance.bulkWrite(bulkOps);
  }

  return sendSuccess(res, null, 'Attendance marked successfully');
});

const getAttendanceStats = asyncHandler(async (req, res) => {
  // Aggregate recent 30 days of attendance for trend graph
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysStr = thirtyDaysAgo.toISOString().split('T')[0];

  const stats = await Attendance.aggregate([
    { $match: { teacherId: req.user._id, date: { $gte: thirtyDaysStr } } },
    { $group: { _id: "$date", present: { $sum: { $cond: [ { $eq: ["$status", "Present"] }, 1, 0 ] } }, total: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  
  return sendSuccess(res, { stats }, 'Attendance stats fetched');
});

// â”€â”€ Parent Messages â”€â”€
const sendParentMessage = asyncHandler(async (req, res) => {
  const { studentId, subject, message, type = 'general', priority = 'normal' } = req.body;

  if (!studentId || !message) {
    const err = new Error('studentId and message are required');
    err.statusCode = 400;
    throw err;
  }

  // Verify student belongs to teacher and has a linked parent
  const student = await Student.findOne({ _id: studentId, assignedTeacher: req.user._id }).lean();
  if (!student) {
    const err = new Error('Student not found or not assigned to you');
    err.statusCode = 403;
    throw err;
  }
  if (!student.parentId) {
    const err = new Error('This student does not have a linked parent account');
    err.statusCode = 400;
    throw err;
  }

  const msg = await ParentMessage.create({
    teacherId: req.user._id,
    parentId: student.parentId,
    studentId: student._id,
    senderRole: 'teacher',
    subject: subject || '',
    message,
    type,
    priority,
  });

  // Also push a notification to the parent
  await Notification.create({
    userId: student.parentId,
    title: `New message from Teacher ${req.user.name}`,
    message: subject ? `${subject}: ${message.slice(0, 80)}...` : message.slice(0, 120),
    type: 'parent-message',
  });

  return sendSuccess(res, { message: msg }, 'Message sent to parent', 201);
});

const getParentMessages = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  const messages = await ParentMessage.find({ teacherId: req.user._id, studentId })
    .sort({ createdAt: -1 })
    .lean();

  const unreadReplyIds = messages
    .filter((m) => (m.senderRole || 'teacher') === 'parent' && !m.isRead)
    .map((m) => m._id);
  if (unreadReplyIds.length > 0) {
    await ParentMessage.updateMany(
      { _id: { $in: unreadReplyIds } },
      { $set: { isRead: true, readAt: new Date() } }
    );
  }

  return sendSuccess(res, { messages }, 'Messages fetched');
});

// â”€â”€ Progress & Rewards Tracking â”€â”€
const getStudentRewardsAndBadges = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  // Verify student belongs to teacher
  const student = await Student.findOne({ _id: studentId, assignedTeacher: req.user._id }).lean();
  if (!student) {
    const err = new Error('Student not found or not assigned to you');
    err.statusCode = 403;
    throw err;
  }

  // Fetch unlocked badges
  const badges = await StudentBadge.find({ studentId })
    .populate('badgeId')
    .sort({ earnedAt: -1 })
    .lean();

  return sendSuccess(res, { badges }, 'Student rewards and badges fetched');
});

// â”€â”€ Announcements â”€â”€
const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, audience = 'all', targetStudents = [], priority = 'normal' } = req.body;
  if (!title || !content) {
    const err = new Error('title and content are required'); err.statusCode = 400; throw err;
  }

  const announcement = await Announcement.create({
    teacherId: req.user._id,
    title,
    content,
    audience,
    targetStudents,
    priority,
  });

  // Emit notifications based on audience
  const notifications = [];
  
  if (audience === 'all') {
    const students = await Student.find({}).lean();
    students.forEach(s => {
      notifications.push({ userId: s.userId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'announcement' });
      if (s.parentId) { notifications.push({ userId: s.parentId, title: '📢 Class Announcement: ' + title, message: content.substring(0, 100), type: 'announcement' }); }
    });
  } else if (audience === 'students' || audience === 'parents') {
    const students = await Student.find({ assignedTeacher: req.user._id }).lean();
    students.forEach(s => {
      if (audience === 'students') {
        notifications.push({ userId: s.userId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'announcement' });
      }
      if (s.parentId && audience === 'parents') {
        notifications.push({ userId: s.parentId, title: '📢 Class Announcement: ' + title, message: content.substring(0, 100), type: 'announcement' });
      }
    });
  } else if (audience === 'specific' && targetStudents.length > 0) {
    const students = await Student.find({ _id: { $in: targetStudents }, assignedTeacher: req.user._id }).lean();
    students.forEach(s => {
      notifications.push({ userId: s.userId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'announcement' });
      if (s.parentId) notifications.push({ userId: s.parentId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'announcement' });
    });
  }

  if (notifications.length > 0) {
    await Notification.insertManyWithBanner(notifications);
  }

  return sendSuccess(res, { announcement }, 'Announcement created', 201);
});

const getAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find({ teacherId: req.user._id })
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, { announcements }, 'OK');
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) { const err = new Error('Not found'); err.statusCode = 404; throw err; }
  if (String(announcement.teacherId) !== String(req.user._id)) { const err = new Error('Forbidden'); err.statusCode = 403; throw err; }
  
  await Announcement.deleteOne({ _id: announcement._id });
  return sendSuccess(res, null, 'Announcement deleted');
});

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   PERFORMANCE & ANALYTICS â€” heavy aggregate endpoint
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const getPerformanceAnalytics = asyncHandler(async (req, res) => {
  const tid = req.user._id;
  const studentDocs = await Student.find({ assignedTeacher: tid })
    .populate({ path: 'userId', select: 'name email profilePhoto' })
    .lean();
  const sIds = studentDocs.map(s => s._id);
  const now = new Date();

  // 1. All progress records for these students
  const allProgress = await Progress.find({ studentId: { $in: sIds } })
    .populate({ path: 'activityId', select: 'title type' })
    .sort({ sessionDate: -1 })
    .lean();

  // 2. Class-wide stats
  const totalSessions = allProgress.length;
  const classAvgAccuracy = totalSessions ? Math.round(allProgress.reduce((s, p) => s + p.accuracy, 0) / totalSessions) : 0;
  const classAvgCompletion = totalSessions ? Math.round(allProgress.reduce((s, p) => s + p.completionRate, 0) / totalSessions) : 0;
  const totalStarsEarned = allProgress.reduce((s, p) => s + (p.starsEarned || 0), 0);
  const bestClassStreak = studentDocs.reduce((mx, s) => Math.max(mx, s.bestStreak || 0), 0);

  // 3. Weekly trend â€” last 4 weeks, per day
  const fourWeeksAgo = new Date(now - 28 * 24 * 60 * 60 * 1000);
  const weeklyTrend = await Progress.aggregate([
    { $match: { studentId: { $in: sIds }, sessionDate: { $gte: fourWeeksAgo } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$sessionDate' } },
      avg: { $avg: '$accuracy' }, count: { $sum: 1 }
    }},
    { $sort: { _id: 1 } }
  ]);

  // 4. Monthly trend â€” last 6 months
  const sixMonthsAgo = new Date(now);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthlyTrend = await Progress.aggregate([
    { $match: { studentId: { $in: sIds }, sessionDate: { $gte: sixMonthsAgo } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m', date: '$sessionDate' } },
      avg: { $avg: '$accuracy' }, count: { $sum: 1 }, stars: { $sum: '$starsEarned' }
    }},
    { $sort: { _id: 1 } }
  ]);

  // 5. Skill radar data â€” top 6 skills
  const skillRadar = await Progress.aggregate([
    { $match: { studentId: { $in: sIds } } },
    { $group: { _id: '$cognitiveSkillPracticed', avg: { $avg: '$accuracy' }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 6 }
  ]);

  // 6. Diagnosis distribution
  const diagDist = {};
  studentDocs.forEach(s => {
    (s.diagnosis || []).forEach(d => { diagDist[d] = (diagDist[d] || 0) + 1; });
  });

  // 7. Mood data (today)
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const moods = await MoodLog.find({ studentId: { $in: sIds }, loggedAt: { $gte: todayStart } })
    .sort({ loggedAt: -1 }).lean();
  const moodByStudent = {};
  moods.forEach(m => { if (!moodByStudent[String(m.studentId)]) moodByStudent[String(m.studentId)] = m.mood; });

  // 8. Badges per student
  const allBadges = await StudentBadge.find({ studentId: { $in: sIds } }).lean();
  const badgesByStudent = {};
  allBadges.forEach(b => {
    const key = String(b.studentId);
    if (!badgesByStudent[key]) badgesByStudent[key] = [];
    badgesByStudent[key].push({ name: b.badgeName, earnedAt: b.earnedAt });
  });

  // 9. Per-student detailed breakdown
  const perStudent = studentDocs.map(s => {
    const stuProg = allProgress.filter(p => String(p.studentId) === String(s._id));
    const avgAcc = stuProg.length ? Math.round(stuProg.reduce((x, p) => x + p.accuracy, 0) / stuProg.length) : 0;
    const totalSt = stuProg.reduce((x, p) => x + (p.starsEarned || 0), 0);
    // Weighted score: accuracy 60%, streak 20% (normalized to 100), stars 20% (normalized)
    const maxStars = Math.max(1, ...studentDocs.map(sd => sd.totalStars || 0));
    const normStreak = Math.min((s.streakDays || 0) * 10, 100);
    const normStars = Math.round(((s.totalStars || 0) / maxStars) * 100);
    const weightedScore = Math.round(avgAcc * 0.6 + normStreak * 0.2 + normStars * 0.2);

    return {
      _id: s._id,
      userId: s.userId?._id,
      name: s.userId?.name || 'Student',
      photo: s.userId?.profilePhoto || '',
      email: s.userId?.email || '',
      level: s.currentLevel || 1,
      levelName: s.levelName || 'Beginner',
      totalStars: s.totalStars || 0,
      totalBadges: s.totalBadges || 0,
      streakDays: s.streakDays || 0,
      bestStreak: s.bestStreak || 0,
      avgAccuracy: avgAcc,
      totalSessions: stuProg.length,
      starsFromSessions: totalSt,
      weightedScore,
      lastActive: s.lastActivityDate,
      diagnosis: s.diagnosis || [],
      mood: moodByStudent[String(s._id)] || null,
      parentId: s.parentId || null,
      badges: badgesByStudent[String(s._id)] || [],
      recentSessions: stuProg.slice(0, 10).map(p => ({
        accuracy: p.accuracy,
        stars: p.starsEarned,
        date: p.sessionDate,
        activity: p.activityId?.title || 'Activity',
        type: p.activityId?.type || '',
        skill: p.cognitiveSkillPracticed,
        time: p.timeTaken,
      })),
    };
  });

  // Sort by weightedScore desc
  perStudent.sort((a, b) => b.weightedScore - a.weightedScore);

  return sendSuccess(res, {
    classStats: {
      totalStudents: studentDocs.length,
      totalSessions,
      avgAccuracy: classAvgAccuracy,
      avgCompletion: classAvgCompletion,
      totalStarsEarned,
      bestClassStreak,
    },
    weeklyTrend: weeklyTrend.map(w => ({ date: w._id, avg: Math.round(w.avg), count: w.count })),
    monthlyTrend: monthlyTrend.map(m => ({ month: m._id, avg: Math.round(m.avg), count: m.count, stars: m.stars })),
    skillRadar: skillRadar.map(s => ({ skill: s._id || 'Other', avg: Math.round(s.avg), count: s.count })),
    diagnosisDistribution: Object.entries(diagDist).map(([k, v]) => ({ diagnosis: k, count: v })),
    students: perStudent,
    top5: perStudent.slice(0, 5),
  }, 'Performance analytics');
});

const announceTopPerformers = asyncHandler(async (req, res) => {
  const { studentIds } = req.body;
  if (!Array.isArray(studentIds) || studentIds.length === 0) {
    const err = new Error('studentIds array is required');
    err.statusCode = 400;
    throw err;
  }

  // Fetch students and verify ownership
  const students = await Student.find({ _id: { $in: studentIds }, assignedTeacher: req.user._id })
    .populate({ path: 'userId', select: 'name' })
    .lean();

  if (students.length === 0) {
    const err = new Error('No valid students found');
    err.statusCode = 404;
    throw err;
  }

  const names = students.map(s => s.userId?.name || 'Student');
  const nameList = names.map((n, i) => `${i + 1}. ${n}`).join('\n');

  // Create public announcement
  const announcement = await Announcement.create({
    teacherId: req.user._id,
    title: 'ðŸ† Top Performers of the Month!',
    content: `Congratulations to our shining stars this month!\n\n${nameList}\n\nKeep up the amazing work! ðŸŒŸ`,
    audience: 'all',
    priority: 'high',
  });

  // Send individual notifications
  const notifications = [];
  students.forEach((s, i) => {
    // Notify the student
    notifications.push({
      userId: s.userId?._id,
      title: `ðŸ† You're a Top Performer!`,
      message: `Congratulations! You've been recognized as #${i + 1} Top Performer of the Month! Keep shining! ðŸŒŸ`,
      type: 'achievement',
    });
    // Notify the parent
    if (s.parentId) {
      notifications.push({
        userId: s.parentId,
        title: `ðŸ† Your Child is a Top Performer!`,
        message: `Great news! ${s.userId?.name || 'Your child'} has been recognized as #${i + 1} Top Performer of the Month! ðŸŒŸ`,
        type: 'achievement',
      });
    }
  });

  // Also notify the teacher
  notifications.push({
    userId: req.user._id,
    title: 'Top Performers Announced! ðŸ“¢',
    message: `You've announced ${names.join(', ')} as the top performers of this month.`,
    type: 'system',
  });

  if (notifications.length > 0) {
    await Notification.insertManyWithBanner(notifications);
  }

  return sendSuccess(res, { announcement, notifiedCount: notifications.length }, 'Top performers announced!', 201);
});

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   COGNITIVE MAP â€” skill-level breakdown & heatmap data
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const getCognitiveMap = asyncHandler(async (req, res) => {
  const tid = req.user._id;
  const studentDocs = await Student.find({ assignedTeacher: tid })
    .populate({ path: 'userId', select: 'name profilePhoto' })
    .lean();
  const sIds = studentDocs.map(s => s._id);

  // All progress
  const allProgress = await Progress.find({ studentId: { $in: sIds } })
    .populate({ path: 'activityId', select: 'title type category' })
    .lean();

  // 1. Skills overview â€” aggregate
  const skillAgg = {};
  allProgress.forEach(p => {
    const sk = p.cognitiveSkillPracticed || 'General';
    if (!skillAgg[sk]) skillAgg[sk] = { skill: sk, totalSessions: 0, totalStars: 0, accSum: 0, timeSum: 0, students: new Set(), difficulties: {} };
    const sa = skillAgg[sk];
    sa.totalSessions++;
    sa.totalStars += p.starsEarned || 0;
    sa.accSum += p.accuracy || 0;
    sa.timeSum += p.timeTaken || 0;
    sa.students.add(String(p.studentId));
    const df = p.difficultyLevel || 'beginner';
    sa.difficulties[df] = (sa.difficulties[df] || 0) + 1;
  });

  const skills = Object.values(skillAgg).map(sa => ({
    skill: sa.skill,
    totalSessions: sa.totalSessions,
    totalStars: sa.totalStars,
    avgAccuracy: sa.totalSessions ? Math.round(sa.accSum / sa.totalSessions) : 0,
    avgTime: sa.totalSessions ? Math.round(sa.timeSum / sa.totalSessions) : 0,
    studentCount: sa.students.size,
    difficulties: sa.difficulties,
  })).sort((a, b) => b.totalSessions - a.totalSessions);

  // 2. Per-student skill heatmap (each student Ã— each skill â†’ avg accuracy)
  const studentSkillMap = {};
  allProgress.forEach(p => {
    const sid = String(p.studentId);
    const sk = p.cognitiveSkillPracticed || 'General';
    if (!studentSkillMap[sid]) studentSkillMap[sid] = {};
    if (!studentSkillMap[sid][sk]) studentSkillMap[sid][sk] = { sum: 0, count: 0 };
    studentSkillMap[sid][sk].sum += p.accuracy || 0;
    studentSkillMap[sid][sk].count++;
  });

  const allSkillNames = skills.map(s => s.skill);
  const heatmap = studentDocs.map(s => {
    const sid = String(s._id);
    const map = studentSkillMap[sid] || {};
    const cells = allSkillNames.map(sk => {
      const d = map[sk];
      return { skill: sk, avg: d ? Math.round(d.sum / d.count) : null, sessions: d ? d.count : 0 };
    });
    return {
      _id: s._id,
      name: s.userId?.name || 'Student',
      photo: s.userId?.profilePhoto || '',
      level: s.currentLevel || 1,
      cells,
    };
  });

  // 3. Activity type distribution
  const typeDist = {};
  allProgress.forEach(p => {
    const t = p.activityId?.type || p.activityId?.category || 'Other';
    if (!typeDist[t]) typeDist[t] = { type: t, count: 0, accSum: 0 };
    typeDist[t].count++;
    typeDist[t].accSum += p.accuracy || 0;
  });
  const types = Object.values(typeDist).map(t => ({
    type: t.type, count: t.count, avgAccuracy: t.count ? Math.round(t.accSum / t.count) : 0,
  })).sort((a, b) => b.count - a.count);

  // 4. Difficulty distribution overall
  const diffDist = {};
  allProgress.forEach(p => {
    const d = p.difficultyLevel || 'beginner';
    diffDist[d] = (diffDist[d] || 0) + 1;
  });

  return sendSuccess(res, {
    skills,
    heatmap,
    allSkillNames,
    activityTypes: types,
    difficultyDistribution: Object.entries(diffDist).map(([k, v]) => ({ difficulty: k, count: v })),
    totalSessions: allProgress.length,
    totalStudents: studentDocs.length,
  }, 'Cognitive map data');
});

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   AI RECOMMENDATIONS â€” per-student smart activity suggestions
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const recommendationEngine = require('../services/recommendationEngine');

const getAIRecommendations = asyncHandler(async (req, res) => {
  const tid = req.user._id;
  const studentDocs = await Student.find({ assignedTeacher: tid })
    .populate({ path: 'userId', select: 'name profilePhoto' })
    .lean();
  const sIds = studentDocs.map(s => s._id);

  // All progress
  const allProgress = await Progress.find({ studentId: { $in: sIds } })
    .populate({ path: 'activityId', select: 'title type' })
    .sort({ sessionDate: -1 })
    .lean();

  // Activity catalog
  const activities = await Activity.find({ isApproved: true })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  // Per-student analysis
  const perStudent = studentDocs.map(s => {
    const stuProgress = allProgress.filter(p => String(p.studentId) === String(s._id));
    const last5 = stuProgress.slice(0, 5);
    const recentAccuracy = last5.length ? Math.round(last5.reduce((sum, p) => sum + (p.accuracy || 0), 0) / last5.length) : 0;

    // Skill analysis
    const skillAgg = {};
    stuProgress.slice(0, 30).forEach(p => {
      const sk = p.cognitiveSkillPracticed || 'General';
      if (!skillAgg[sk]) skillAgg[sk] = { sum: 0, count: 0 };
      skillAgg[sk].sum += p.accuracy || 0;
      skillAgg[sk].count++;
    });

    const skillBreakdown = Object.entries(skillAgg).map(([skill, v]) => ({
      skill,
      avg: v.count ? Math.round(v.sum / v.count) : 0,
      sessions: v.count,
    })).sort((a, b) => a.avg - b.avg);

    const weakSkills = skillBreakdown.filter(sk => sk.avg < 60);
    const strongSkills = skillBreakdown.filter(sk => sk.avg >= 80);

    // Determine status
    let status = 'steady';
    let statusLabel = 'On Track';
    let statusColor = '#f59e0b';
    if (recentAccuracy >= 80) { status = 'excelling'; statusLabel = 'Excelling'; statusColor = '#10b981'; }
    else if (recentAccuracy < 50) { status = 'struggling'; statusLabel = 'Needs Support'; statusColor = '#ef4444'; }

    // Generate AI insight text
    let insight = '';
    if (weakSkills.length > 0) {
      insight = `Focus on ${weakSkills.map(w => w.skill).join(', ')} â€” averaging ${weakSkills[0]?.avg || 0}% accuracy. `;
    }
    if (status === 'excelling') {
      insight += 'Ready for higher difficulty challenges!';
    } else if (status === 'struggling') {
      insight += 'Consider reducing difficulty and reinforcing fundamentals.';
    } else {
      insight += 'Maintaining steady progress â€” diversify activity types.';
    }

    // Run recommendation engine
    let recommendations = [];
    try {
      recommendations = recommendationEngine({
        student: s,
        recentProgress: stuProgress,
        activityCatalog: activities,
      });
    } catch (e) {
      recommendations = [];
    }

    return {
      _id: s._id,
      name: s.userId?.name || 'Student',
      photo: s.userId?.profilePhoto || '',
      level: s.currentLevel || 1,
      recentAccuracy,
      totalSessions: stuProgress.length,
      streakDays: s.streakDays || 0,
      status,
      statusLabel,
      statusColor,
      weakSkills,
      strongSkills,
      skillBreakdown,
      insight,
      recommendations: recommendations.map(r => ({
        _id: r._id,
        title: r.title,
        type: r.type,
        difficultyLevel: r.difficultyLevel,
        cognitiveSkills: r.cognitiveSkills || [],
        estimatedTime: r.estimatedTime,
        reason: r.reason,
      })),
    };
  });

  // Sort: struggling first, then steady, then excelling  
  const order = { struggling: 0, steady: 1, excelling: 2 };
  perStudent.sort((a, b) => (order[a.status] || 1) - (order[b.status] || 1));

  // Class-wide insights
  const totalStudents = perStudent.length;
  const struggling = perStudent.filter(s => s.status === 'struggling').length;
  const excelling = perStudent.filter(s => s.status === 'excelling').length;
  const steady = totalStudents - struggling - excelling;

  // Most common weak skills across class
  const classWeakMap = {};
  perStudent.forEach(s => {
    s.weakSkills.forEach(w => {
      classWeakMap[w.skill] = (classWeakMap[w.skill] || 0) + 1;
    });
  });
  const classWeakSkills = Object.entries(classWeakMap)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return sendSuccess(res, {
    students: perStudent,
    classSummary: { totalStudents, struggling, excelling, steady },
    classWeakSkills,
    totalActivitiesAvailable: activities.length,
  }, 'AI Recommendations');
});

const generateTimeboundReport = asyncHandler(async (req, res) => {
  const timeframe = req.query.timeframe || 'monthly';
  const endDate = new Date();
  const startDate = new Date();
  
  if (timeframe === 'daily') startDate.setDate(startDate.getDate() - 1);
  else if (timeframe === 'weekly') startDate.setDate(startDate.getDate() - 7);
  else if (timeframe === 'monthly') startDate.setMonth(startDate.getMonth() - 1);
  else if (timeframe === 'yearly') startDate.setFullYear(startDate.getFullYear() - 1);

  // 1. Get raw baseline: Students
  const students = await Student.find({ assignedTeacher: req.user._id }).populate('userId', 'name').lean();
  const studentIds = students.map(s => s._id);
  const startDateKey = toYmd(startDate);
  const endDateKey = toYmd(endDate);

  // 2. Attendance
  const attendanceLogs = await Attendance.find({
    teacherId: req.user._id,
    date: { $gte: startDateKey, $lte: endDateKey }
  }).lean();
  
  let totalPresent = 0, totalAbsent = 0;
  attendanceLogs.forEach((log) => {
    if (log.status === 'Present') totalPresent++;
    else if (log.status === 'Absent') totalAbsent++;
  });
  const attendanceRate = totalPresent + totalAbsent > 0 ? Math.round((totalPresent / (totalPresent + totalAbsent)) * 100) : 0;

  // 3. Activity Assignments (Assigned vs Completed bounded)
  const assignmentsAssigned = await ActivityAssignment.find({
    assignedBy: req.user._id,
    assignedAt: { $gte: startDate, $lte: endDate }
  }).lean();
  
  const assignmentsCompleted = await ActivityAssignment.find({
    assignedBy: req.user._id,
    isCompleted: true,
    completedAt: { $gte: startDate, $lte: endDate }
  }).lean();

  const totalAssigned = assignmentsAssigned.length;
  const totalCompleted = assignmentsCompleted.length;
  const assignmentCompletionRate = totalAssigned > 0 ? Math.round((totalCompleted / totalAssigned) * 100) : 0;

  // 4. Badges (Rewards)
  const badges = await StudentBadge.find({
    studentId: { $in: studentIds },
    earnedAt: { $gte: startDate, $lte: endDate }
  }).lean();
  const totalBadgesEarned = badges.length;

  // 5. Worksheets
  const worksheets = await Worksheet.find({
    uploadedBy: req.user._id,
    createdAt: { $gte: startDate, $lte: endDate }
  }).lean();
  const totalWorksheetsAdded = worksheets.length;

  // 6. Planner 
  const plannerEvents = await PlannerEvent.find({
    teacherId: req.user._id,
    date: { $gte: startDate, $lte: endDate }
  }).lean();
  const totalPlannerEvents = plannerEvents.length;

  // 7. Overall Performance & Progress Snapshot (Using sessionDate from Progress ledgers)
  const progressLogs = await Progress.find({
    studentId: { $in: studentIds },
    sessionDate: { $gte: startDate, $lte: endDate }
  }).lean();

  let classStars = 0;
  let totalActivities = progressLogs.length; // Each Progress log is exactly one completed activity
  let highestLevel = 1;

  // Track accuracy sums for cognitive metrics
  const cogBuckets = { focus: [], memory: [], problemSolving: [], logic: [], creativity: [] };

  progressLogs.forEach(p => {
    classStars += (p.starsEarned || 0);
    
    // Bucket accuracy into cognitive skill categories dynamically
    const skill = (p.cognitiveSkillPracticed || '').toLowerCase();
    if (skill.includes('focus') || skill === 'attention') cogBuckets.focus.push(p.accuracy || 0);
    else if (skill.includes('memory')) cogBuckets.memory.push(p.accuracy || 0);
    else if (skill.includes('problem') || skill.includes('solving')) cogBuckets.problemSolving.push(p.accuracy || 0);
    else if (skill.includes('logic') || skill.includes('reasoning')) cogBuckets.logic.push(p.accuracy || 0);
    else if (skill.includes('creativ') || skill.includes('imagin')) cogBuckets.creativity.push(p.accuracy || 0);
    else {
      // Dump randomly into general Logic if undefined to build some metric for legacy data
      cogBuckets.logic.push(p.accuracy || 0); 
    }
  });

  // Calculate highest level globally from active students
  students.forEach(s => {
    if (s.currentLevel && s.currentLevel > highestLevel) highestLevel = s.currentLevel;
  });

  // Average the cognitive skill buckets (fallback to 0)
  const getAvg = (arr) => arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const cognitiveMap = {
    focus: getAvg(cogBuckets.focus),
    memory: getAvg(cogBuckets.memory),
    problemSolving: getAvg(cogBuckets.problemSolving),
    logic: getAvg(cogBuckets.logic),
    creativity: getAvg(cogBuckets.creativity)
  };

  // 8. Individual Student Breakdown
  const studentBreakdown = students.map(s => {
    // Filter the delta timeframe for this student specifically
    const sProgs = progressLogs.filter(p => String(p.studentId) === String(s._id));
    const sStars = sProgs.reduce((acc, p) => acc + (p.starsEarned || 0), 0);
    const sActs = sProgs.length;
    
    // Filter badges unlocked in the timeframe for this student
    const sBadges = badges.filter(b => String(b.studentId) === String(s._id)).length;
    
    return {
      _id: s._id,
      name: s.userId?.name || s.rollNumber || 'Unknown Student',
      level: s.currentLevel || 1,
      starsEarned: sStars,
      activitiesCompleted: sActs,
      badgesEarned: sBadges
    };
  });

  const reportPayload = {
    timeframe,
    startDate,
    endDate,
    studentData: {
      totalActiveStudents: students.length,
      highestLevelInClass: highestLevel
    },
    attendance: {
      totalPresent,
      totalAbsent,
      rate: attendanceRate
    },
    assignments: {
      assigned: totalAssigned,
      completed: totalCompleted,
      completionRate: assignmentCompletionRate
    },
    rewards: {
      totalBadges: totalBadgesEarned,
      totalStars: classStars
    },
    performance: {
      totalActivitiesSystemWide: totalActivities
    },
    worksheets: {
      totalUploaded: totalWorksheetsAdded
    },
    planner: {
      totalEvents: totalPlannerEvents
    },
    cognitive: cognitiveMap,
    studentBreakdown
  };

  return sendSuccess(res, { report: reportPayload }, `Generated ${timeframe} report successfully`);
});

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MONTHLY SUMMARY â€” MoM Comparative Dashboard
   Returns current month + previous month data in ONE call
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const getMonthlySummary = asyncHandler(async (req, res) => {
  const reqMonth = parseInt(req.query.month, 10); // 1-12
  const reqYear  = parseInt(req.query.year, 10);

  const now = new Date();
  const month = isNaN(reqMonth) ? now.getMonth() + 1 : reqMonth;
  const year  = isNaN(reqYear)  ? now.getFullYear()   : reqYear;

  // Current month bounds
  const curStart = new Date(year, month - 1, 1, 0, 0, 0);
  const curEnd   = new Date(year, month, 0, 23, 59, 59); // last day of month

  // Previous month bounds
  const prevStart = new Date(year, month - 2, 1, 0, 0, 0);
  const prevEnd   = new Date(year, month - 1, 0, 23, 59, 59);

  // Students
  const students = await Student.find({ assignedTeacher: req.user._id }).populate('userId', 'name profilePhoto').lean();
  const sIds = students.map(s => s._id);

  // Helper: aggregate one month's data
  async function aggregateMonth(start, end) {
    const startKey = toYmd(start);
    const endKey = toYmd(end);
    // Progress logs (immutable ledger)
    const progress = await Progress.find({
      studentId: { $in: sIds },
      sessionDate: { $gte: start, $lte: end }
    }).lean();

    const totalSessions = progress.length;
    const totalStars = progress.reduce((s, p) => s + (p.starsEarned || 0), 0);
    const avgAccuracy = totalSessions > 0
      ? Math.round(progress.reduce((s, p) => s + p.accuracy, 0) / totalSessions)
      : 0;
    const avgCompletion = totalSessions > 0
      ? Math.round(progress.reduce((s, p) => s + p.completionRate, 0) / totalSessions)
      : 0;

    // Cognitive buckets
    const cog = { focus: [], memory: [], problemSolving: [], logic: [], creativity: [] };
    progress.forEach(p => {
      const sk = (p.cognitiveSkillPracticed || '').toLowerCase();
      if (sk.includes('focus') || sk === 'attention') cog.focus.push(p.accuracy);
      else if (sk.includes('memory')) cog.memory.push(p.accuracy);
      else if (sk.includes('problem') || sk.includes('solving')) cog.problemSolving.push(p.accuracy);
      else if (sk.includes('logic') || sk.includes('reasoning')) cog.logic.push(p.accuracy);
      else if (sk.includes('creativ') || sk.includes('imagin')) cog.creativity.push(p.accuracy);
      else cog.logic.push(p.accuracy);
    });
    const avg = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
    const cognitive = {
      focus: avg(cog.focus), memory: avg(cog.memory),
      problemSolving: avg(cog.problemSolving), logic: avg(cog.logic), creativity: avg(cog.creativity)
    };

    // Attendance
    const attLogs = await Attendance.find({ teacherId: req.user._id, date: { $gte: startKey, $lte: endKey } }).lean();
    let present = 0, absent = 0;
    attLogs.forEach((a) => {
      if (a.status === 'Present') present++;
      else if (a.status === 'Absent') absent++;
    });
    const attendanceRate = (present + absent) > 0 ? Math.round((present / (present + absent)) * 100) : 0;

    // Assignments
    const assigned = await ActivityAssignment.countDocuments({ assignedBy: req.user._id, assignedAt: { $gte: start, $lte: end } });
    const completed = await ActivityAssignment.countDocuments({ assignedBy: req.user._id, isCompleted: true, completedAt: { $gte: start, $lte: end } });

    // Badges
    const badges = await StudentBadge.countDocuments({ studentId: { $in: sIds }, earnedAt: { $gte: start, $lte: end } });

    // Worksheets uploaded
    const worksheets = await Worksheet.countDocuments({ uploadedBy: req.user._id, createdAt: { $gte: start, $lte: end } });

    // Planner events
    const plannerEvents = await PlannerEvent.countDocuments({ teacherId: req.user._id, date: { $gte: start, $lte: end } });

    // Day-by-day activity trend for the month (for chart)
    const dailyTrend = await Progress.aggregate([
      { $match: { studentId: { $in: sIds }, sessionDate: { $gte: start, $lte: end } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$sessionDate' } },
        sessions: { $sum: 1 },
        avgAcc: { $avg: '$accuracy' },
        stars: { $sum: '$starsEarned' }
      }},
      { $sort: { _id: 1 } }
    ]);

    return {
      totalSessions, totalStars, avgAccuracy, avgCompletion, cognitive,
      attendance: { present, absent, rate: attendanceRate },
      assignments: { assigned, completed },
      badges, worksheets, plannerEvents, dailyTrend
    };
  }

  // Fetch both months in parallel
  const [current, previous] = await Promise.all([
    aggregateMonth(curStart, curEnd),
    aggregateMonth(prevStart, prevEnd)
  ]);

  // Delta calculator
  const delta = (cur, prev) => {
    if (prev === 0 && cur === 0) return 0;
    if (prev === 0) return cur > 0 ? 100 : 0;
    return Math.round(((cur - prev) / prev) * 100);
  };

  // Student leaderboard for current month
  const studentPerf = students.map(s => {
    const sId = String(s._id);
    // We need progress for this student in current month
    // Since we already have the data, let's re-query just for breakdown
    return { student: s, sId };
  });

  // Student-level breakdown for leaderboard
  const curProgress = await Progress.find({
    studentId: { $in: sIds },
    sessionDate: { $gte: curStart, $lte: curEnd }
  }).lean();

  const leaderboard = students.map(s => {
    const sp = curProgress.filter(p => String(p.studentId) === String(s._id));
    return {
      _id: s._id,
      name: s.userId?.name || 'Unknown',
      photo: s.userId?.profilePhoto || null,
      stars: sp.reduce((acc, p) => acc + (p.starsEarned || 0), 0),
      activities: sp.length,
      avgAccuracy: sp.length > 0 ? Math.round(sp.reduce((a, p) => a + p.accuracy, 0) / sp.length) : 0,
      level: s.currentLevel || 1
    };
  }).sort((a, b) => b.stars - a.stars || b.activities - a.activities);

  // Top skill of the month
  const skillCounts = {};
  curProgress.forEach(p => {
    const sk = p.cognitiveSkillPracticed || 'General';
    skillCounts[sk] = (skillCounts[sk] || 0) + 1;
  });
  const topSkill = Object.entries(skillCounts).sort((a, b) => b[1] - a[1])[0] || ['None', 0];

  return sendSuccess(res, {
    month, year,
    monthLabel: curStart.toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
    prevMonthLabel: prevStart.toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
    totalStudents: students.length,
    current,
    previous,
    deltas: {
      sessions: delta(current.totalSessions, previous.totalSessions),
      stars: delta(current.totalStars, previous.totalStars),
      accuracy: delta(current.avgAccuracy, previous.avgAccuracy),
      attendance: delta(current.attendance.rate, previous.attendance.rate),
      assigned: delta(current.assignments.assigned, previous.assignments.assigned),
      completed: delta(current.assignments.completed, previous.assignments.completed),
      badges: delta(current.badges, previous.badges),
      worksheets: delta(current.worksheets, previous.worksheets)
    },
    leaderboard: leaderboard.slice(0, 10),
    topSkill: { name: topSkill[0], count: topSkill[1] }
  }, 'Monthly summary');
});


/* ----------------------------------------------------------------
   AI WORKSHEET GENERATOR — Gemini 1.5 Flash
---------------------------------------------------------------- */
async function generateAiWorksheet(req, res) {
  try {
    const { prompt, category, ageGroup, difficultyLevel, title } = req.body;
    if (!prompt || !prompt.trim()) return res.status(400).json({ success: false, message: 'Prompt is required' });

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    if (!GEMINI_API_KEY) return res.status(500).json({ success: false, message: 'Gemini API key not configured. Add GEMINI_API_KEY to .env' });

    const systemPrompt = `You are an expert special education teacher creating worksheets for children aged ${ageGroup || '5-10'} with difficulty level: ${difficultyLevel || 'beginner'}. Category: ${category || 'General'}. Create a structured, engaging worksheet based on this teacher prompt: "${prompt}"

You MUST respond with ONLY valid JSON (no markdown, no explanation, no code blocks) in exactly this format:
{"title":"worksheet title","description":"2-3 sentence description","instructions":"Clear simple instructions for student","questions":[{"type":"mcq","q":"Question text?","options":["Option A","Option B","Option C","Option D"],"answer":"Option A"}],"tips":"Teacher tips for delivering this worksheet","estimatedMinutes":15}

Rules: Generate 5-8 questions appropriate for age and difficulty. For beginner use simple vocabulary and short sentences. Questions must be special-education friendly. Return ONLY the JSON object, nothing else.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }],
          generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 2048 }
        })
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res.status(502).json({ success: false, message: `Gemini API error: ${geminiRes.status}`, detail: errText.slice(0, 400) });
    }

    const geminiData = await geminiRes.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let aiContent;
    try { aiContent = JSON.parse(cleaned); }
    catch (parseErr) {
      return res.status(422).json({ success: false, message: 'Gemini returned invalid JSON. Try rephrasing your prompt.', raw: rawText.slice(0, 500) });
    }

    const Worksheet = require('../models/Worksheet');
    const ws = await Worksheet.create({
      title: title || aiContent.title || 'AI Generated Worksheet',
      description: aiContent.description || '',
      uploadedBy: req.user.userId,
      fileType: 'interactive',
      fileUrl: '',
      ageGroup: ageGroup || '6-8',
      category: category || 'General Knowledge & Life Skills',
      difficultyLevel: difficultyLevel || 'beginner',
      isApproved: true,
      aiGenerated: true,
      aiContent,
      aiPrompt: prompt,
    });

    return res.status(201).json({ success: true, message: 'AI Worksheet generated successfully!', worksheet: ws, aiContent });
  } catch (err) {
    console.error('generateAiWorksheet error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
}
module.exports = {
  getStudents,
  registerStudent,
  updateStudent,
  linkParent,
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  uploadWorksheet,
  deleteWorksheet,
  getWorksheets,
  updateWorksheet,
  createAssignment,
  getAssignments,
  getProgressByStudent,
  getAllProgress,
  createFeedback,
  getFeedbackByStudent,
  analyticsByStudent,
  getTeacherProfile,
  updateTeacherProfile,
  updateTeacherPhoto,
  changeTeacherPassword,
  getNotifications,
  markNotificationRead,
  getPlannerEvents,
  createPlannerEvent,
  updatePlannerEvent,
  deletePlannerEvent,
  getDashboardAnalytics,
  getDailyAttendance,
  markAttendance,
  getAttendanceStats,
  sendParentMessage,
  getParentMessages,
  getStudentRewardsAndBadges,
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement,
  markAllNotificationsRead,
  getPerformanceAnalytics,
  announceTopPerformers,
  getCognitiveMap,
  getAIRecommendations,
  generateTimeboundReport,
  getMonthlySummary,
  generateAiWorksheet
};




