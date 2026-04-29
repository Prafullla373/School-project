const path = require('path');
const multer = require('multer');
const crypto = require('crypto');

const MAX_BYTES = 10 * 1024 * 1024;
const allowedMime = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf'
]);

function sanitizeFilename(originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const base = path.basename(originalName, ext).replace(/[^a-zA-Z0-9-_]/g, '').slice(0, 40);
  const id = crypto.randomUUID().slice(0, 8);
  return `${base || 'file'}-${id}${ext}`;
}

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (!allowedMime.has(file.mimetype)) {
    return cb(new Error('Unsupported file type'));
  }
  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_BYTES }
});

module.exports = { upload, sanitizeFilename, allowedMime, MAX_BYTES };

