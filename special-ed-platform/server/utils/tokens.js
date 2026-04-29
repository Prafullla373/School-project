const jwt = require('jsonwebtoken');
const crypto = require('crypto');

function getJwtSecrets() {
  const accessSecret = process.env.JWT_ACCESS_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET;
  if (!accessSecret || !refreshSecret) {
    const err = new Error('JWT secrets are not configured.');
    err.statusCode = 500;
    throw err;
  }

  // Secret rotation support: keep the "current" secret first; allow verifying with previous secrets.
  const accessSecrets = String(accessSecret)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const refreshSecrets = String(refreshSecret)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    accessSecrets,
    refreshSecrets,
    currentAccessSecret: accessSecrets[0],
    currentRefreshSecret: refreshSecrets[0]
  };
}

function signAccessToken(payload) {
  const { currentAccessSecret } = getJwtSecrets();
  return jwt.sign(payload, currentAccessSecret, { expiresIn: '15m' });
}

function signRefreshToken(payload) {
  const { currentRefreshSecret } = getJwtSecrets();
  // jti enables blacklist/rotation checks
  const jti = crypto.randomUUID();
  return {
    token: jwt.sign({ ...payload, jti }, currentRefreshSecret, { expiresIn: '7d' }),
    jti
  };
}

function verifyWithRotation(token, secrets) {
  let lastErr;
  for (const secret of secrets) {
    try {
      return jwt.verify(token, secret);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Invalid token');
}

function verifyAccessToken(token) {
  const { accessSecrets } = getJwtSecrets();
  return verifyWithRotation(token, accessSecrets);
}

function verifyRefreshToken(token) {
  const { refreshSecrets } = getJwtSecrets();
  return verifyWithRotation(token, refreshSecrets);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
};

