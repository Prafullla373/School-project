const User = require('../models/User');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');
const RefreshTokenBlacklist = require('../models/RefreshTokenBlacklist');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/tokens');
const { COOKIE_NAMES } = require('../utils/constants');

function refreshCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  const sameSiteEnv = (process.env.REFRESH_COOKIE_SAMESITE || '').toLowerCase();
  const secureEnv = (process.env.REFRESH_COOKIE_SECURE || '').toLowerCase();

  const sameSite =
    sameSiteEnv === 'none' ? 'none'
  : sameSiteEnv === 'lax' ? 'lax'
  : sameSiteEnv === 'strict' ? 'strict'
  : (isProd ? 'none' : 'lax');

  const secure =
    secureEnv === 'true' ? true
  : secureEnv === 'false' ? false
  : isProd;

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

/* ── Helper: compute ageGroup from numeric age ── */
function ageToGroup(age) {
  if (age == null) return '';
  if (age >= 3 && age <= 5) return '3-5';
  if (age >= 6 && age <= 8) return '6-8';
  if (age >= 9 && age <= 12) return '9-12';
  if (age >= 13) return '13+';
  return '';
}

/* ── Helper: compute age from DOB string ── */
function calcAgeFromDob(dob) {
  if (!dob) return null;
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age > 0 ? age : null;
}

/* ── Helper: map UI diagnosis labels to DB constants ── */
const DIAGNOSIS_MAP = {
  'adhd': 'ADHD',
  'autism spectrum disorder': 'ASD',
  'learning disability': 'LD',
  'slow learner': 'SlowLearner',
  'dyslexia': 'Dyslexia',
  'dyscalculia': 'Dyscalculia',
  'other': 'Other'
};

function mapDiagnosis(label) {
  if (!label) return '';
  return DIAGNOSIS_MAP[label.toLowerCase()] || label;
}

/* ── Helper: map UI cognitive level to DB constant ── */
function mapCognitiveLevel(level) {
  if (!level) return 'beginner';
  const lower = level.toLowerCase();
  if (lower === 'beginner') return 'beginner';
  if (lower === 'intermediate') return 'intermediate';
  if (lower === 'advanced') return 'advanced';
  return 'beginner';
}

/* ── REGISTER ── */
const register = asyncHandler(async (req, res) => {
  const { role, password } = req.body;

  // Build common User fields
  // Students send firstName+lastName; others send fullName
  const name = role === 'student'
    ? `${(req.body.firstName || '').trim()} ${(req.body.lastName || '').trim()}`.trim()
    : (req.body.fullName || req.body.name || '').trim();

  const email = (req.body.email || '').trim().toLowerCase();
  const mobile = (req.body.mobile || req.body.studentMobile || '').trim();
  const gender = (req.body.gender || '').toLowerCase();
  const dob = req.body.dob || null;

  // Require email for teacher & admin; for student & parent it may be optional
  if (!email && (role === 'teacher' || role === 'admin')) {
    const err = new Error('Email is required');
    err.statusCode = 400;
    throw err;
  }

  // Check for duplicate email (only if email is provided)
  if (email) {
    const exists = await User.findOne({ email }).lean();
    if (exists) {
      const err = new Error('Email already registered');
      err.statusCode = 409;
      throw err;
    }
  }

  // Create User
  const userData = { name, password, role };
  if (email) userData.email = email;
  if (mobile) userData.mobile = mobile;
  if (gender) userData.gender = gender;
  if (dob) userData.dob = dob;

  let user;
  try {
    user = await User.create(userData);
  } catch (err) {
    if (err.code === 11000) {
      const e = new Error('Email already registered');
      e.statusCode = 409;
      throw e;
    }
    throw err;
  }

  // Create role-specific profile inside a try-catch to rollback User if it fails
  try {
  if (role === 'student') {
    const age = calcAgeFromDob(dob);
    const diagnosis = req.body.disability ? [mapDiagnosis(req.body.disability)] : [];
    
    // Auto-assign to the most recently active/created teacher in the system
    const defaultTeacher = await User.findOne({ role: 'teacher' }).sort({ createdAt: -1 }).lean();

    await Student.create({
      userId: user._id,
      rollNumber: req.body.rollNumber || '',
      studentMobile: req.body.studentMobile || '',
      parentMobile: req.body.parentMobile || '',
      schoolName: req.body.schoolName || '',
      standard: req.body.standard || '',
      section: req.body.section || '',
      age,
      ageGroup: ageToGroup(age),
      cognitiveLevel: mapCognitiveLevel(req.body.cognitiveLevel),
      diagnosis,
      assignedTeacher: defaultTeacher ? defaultTeacher._id : null
    });
  } else if (role === 'parent') {
    await Parent.create({
      userId: user._id,
      relation: req.body.relation || 'Guardian',
      studentRollNo: req.body.studentRollNo || '',
      studentMobile: req.body.studentMobile || ''
    });

    // ── Link parent to the child's Student record ──
    // Find student by rollNumber OR parentMobile, then set parentId
    const rollNo = (req.body.studentRollNo || '').trim();
    const stuMobile = (req.body.studentMobile || '').trim();

    let linkedStudent = null;
    if (rollNo) {
      linkedStudent = await Student.findOne({ rollNumber: rollNo });
    }
    if (!linkedStudent && stuMobile) {
      linkedStudent = await Student.findOne({
        $or: [{ studentMobile: stuMobile }, { parentMobile: stuMobile }]
      });
    }
    if (linkedStudent && !linkedStudent.parentId) {
      linkedStudent.parentId = user._id;
      await linkedStudent.save();
    }
  } else if (role === 'teacher') {
    await Teacher.create({
      userId: user._id,
      employeeId: req.body.employeeId || '',
      schoolName: req.body.schoolName || ''
    });
  } else if (role === 'admin') {
    await Admin.create({
      userId: user._id,
      adminId: req.body.adminId || '',
      roleType: req.body.roleType || 'admin',
      designation: req.body.designation || '',
      schoolName: req.body.schoolName || ''
    });
  }
  } catch (err) {
    // Rollback user creation
    await User.findByIdAndDelete(user._id);
    throw err;
  }

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
  const { token: refreshToken, jti } = signRefreshToken({
    sub: user._id.toString(),
    role: user.role
  });

  res.cookie(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, refreshCookieOptions());

  return sendSuccess(
    res,
    {
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      accessToken,
      refreshTokenId: jti
    },
    'Registered successfully',
    201
  );
});

/* ── LOGIN (email OR mobile) ── */
const login = asyncHandler(async (req, res) => {
  const { password, identifier, identifierType } = req.body;

  // Support both old format (email field) and new format (identifier + identifierType)
  let user;
  if (identifier) {
    if (identifierType === 'mobile') {
      user = await User.findOne({ mobile: identifier.trim() }).select('+password');
    } else {
      user = await User.findOne({ email: identifier.trim().toLowerCase() }).select('+password');
    }
  } else {
    // Backward compatibility: plain email field
    const email = (req.body.email || '').trim().toLowerCase();
    user = await User.findOne({ email }).select('+password');
  }

  if (!user || !user.isActive) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  if (user.isLocked) {
    const err = new Error('Account temporarily locked. Try again later.');
    err.statusCode = 423;
    throw err;
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      user.failedLoginAttempts = 0;
    }
    await user.save();
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
  const { token: refreshToken, jti } = signRefreshToken({
    sub: user._id.toString(),
    role: user.role
  });

  res.cookie(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, refreshCookieOptions());

  return sendSuccess(res, { user: { _id: user._id, name: user.name, email: user.email, role: user.role }, accessToken, refreshTokenId: jti }, 'Logged in');
});

const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies[COOKIE_NAMES.REFRESH_TOKEN];
  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      if (decoded && decoded.jti) {
        await RefreshTokenBlacklist.create({
          jti: decoded.jti,
          userId: decoded.sub,
          expiresAt: new Date(decoded.exp * 1000)
        });
      }
    } catch (_e) {
      // ignore invalid refresh token
    }
  }

  res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, { path: '/api/auth' });
  return sendSuccess(res, {}, 'Logged out');
});

const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies[COOKIE_NAMES.REFRESH_TOKEN];
  if (!token) {
    const err = new Error('Missing refresh token');
    err.statusCode = 401;
    throw err;
  }

  const decoded = verifyRefreshToken(token);
  const blacklisted = await RefreshTokenBlacklist.findOne({ jti: decoded.jti }).lean();
  if (blacklisted) {
    const err = new Error('Refresh token revoked');
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(decoded.sub).lean();
  if (!user || !user.isActive) {
    const err = new Error('User not found or inactive');
    err.statusCode = 401;
    throw err;
  }

  // rotate: blacklist current jti, set a new refresh token
  await RefreshTokenBlacklist.create({
    jti: decoded.jti,
    userId: user._id,
    expiresAt: new Date(decoded.exp * 1000)
  });

  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
  const { token: newRefreshToken, jti } = signRefreshToken({
    sub: user._id.toString(),
    role: user.role
  });

  res.cookie(COOKIE_NAMES.REFRESH_TOKEN, newRefreshToken, refreshCookieOptions());
  return sendSuccess(res, { accessToken, refreshTokenId: jti }, 'Token refreshed');
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  return sendSuccess(res, { user }, 'OK');
});

/* ── UPDATE PROFILE ── */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, mobile, gender, dob } = req.body;
  const updates = {};
  
  if (name !== undefined) updates.name = name.trim();
  if (mobile !== undefined) updates.mobile = mobile.trim();
  if (gender !== undefined) updates.gender = gender.toLowerCase();
  if (dob !== undefined) updates.dob = dob;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  return sendSuccess(res, { user }, 'Profile updated successfully');
});

/* ── CHANGE PASSWORD ── */
const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    const err = new Error('Old and new passwords are required');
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
    const err = new Error('Incorrect current password');
    err.statusCode = 401;
    throw err;
  }

  user.password = newPassword;
  await user.save();

  return sendSuccess(res, {}, 'Password changed successfully');
});

/* ── UPLOAD PROFILE PHOTO (base64) ── */
const uploadProfilePhoto = asyncHandler(async (req, res) => {
  const { photo } = req.body;
  if (!photo || typeof photo !== 'string') {
    const err = new Error('Photo data is required');
    err.statusCode = 400;
    throw err;
  }

  // Validate it looks like a data URI or base64
  if (!photo.startsWith('data:image/')) {
    const err = new Error('Invalid image format. Must be a data:image/* URI');
    err.statusCode = 400;
    throw err;
  }

  // Enforce a size limit (~2MB base64)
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

  return sendSuccess(res, { user }, 'Profile photo updated');
});

module.exports = { register, login, logout, refreshToken, me, uploadProfilePhoto, updateProfile, changePassword };
