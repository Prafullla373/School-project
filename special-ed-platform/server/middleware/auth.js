const User = require('../models/User');
const { verifyAccessToken } = require('../utils/tokens');

async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      const err = new Error('Missing access token');
      err.statusCode = 401;
      throw err;
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub).lean();
    if (!user || !user.isActive) {
      const err = new Error('User not found or inactive');
      err.statusCode = 401;
      throw err;
    }

    req.user = { _id: user._id, role: user.role, email: user.email, name: user.name };
    next();
  } catch (e) {
    e.statusCode = e.statusCode || 401;
    next(e);
  }
}

function authorizeRoles(...roles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      const err = new Error('Unauthorized');
      err.statusCode = 401;
      return next(err);
    }
    if (!roles.includes(req.user.role)) {
      const err = new Error('Forbidden');
      err.statusCode = 403;
      return next(err);
    }
    return next();
  };
}

module.exports = { verifyToken, authorizeRoles };

