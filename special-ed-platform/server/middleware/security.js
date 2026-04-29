const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

function securityMiddleware(app) {
  app.set('trust proxy', 1);

  app.use(helmet());

  const allowList = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, cb) {
        if (!origin) return cb(null, true); // server-to-server / curl
        if (!allowList.length) return cb(null, true); // dev convenience
        if (allowList.includes(origin)) return cb(null, true);
        return cb(new Error('CORS blocked origin'));
      },
      credentials: true
    })
  );

  // Production-friendly, env-driven rate limits.
  // Split read/write traffic because dashboards can legitimately generate many GET calls.
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
  const readLimit = Number(process.env.RATE_LIMIT_READ || 12000);
  const writeLimit = Number(process.env.RATE_LIMIT_WRITE || 3000);

  const baseLimiterOptions = {
    windowMs,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, data: {}, message: 'Too many requests. Please try again later.' }
  };

  const readLimiter = rateLimit({
    ...baseLimiterOptions,
    limit: readLimit,
    skip: (req) => !['GET', 'HEAD', 'OPTIONS'].includes(req.method)
  });

  const writeLimiter = rateLimit({
    ...baseLimiterOptions,
    limit: writeLimit,
    skip: (req) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method)
  });

  app.use('/api', readLimiter);
  app.use('/api', writeLimiter);

  /* ── Stricter limiter for auth endpoints (brute-force protection) ── */
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.RATE_LIMIT_AUTH || 60),
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, data: {}, message: 'Too many login attempts. Please try again later.' }
  });
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);

  app.use(mongoSanitize());
  app.use(xss());
}

module.exports = securityMiddleware;

