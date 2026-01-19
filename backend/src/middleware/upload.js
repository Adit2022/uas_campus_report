const path = require('path');
const fs = require('fs');
const multer = require('multer');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function makeStorage(uploadDir) {
  ensureDir(uploadDir);
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      const safeExt = ['.jpg','.jpeg','.png','.webp'].includes(ext) ? ext : '.jpg';
      const name = `img_${Date.now()}_${Math.random().toString(16).slice(2)}${safeExt}`;
      cb(null, name);
    }
  });
}

function imageOnly(req, file, cb) {
  const ok = ['image/jpeg','image/png','image/webp'].includes(file.mimetype);
  cb(ok ? null : new Error('Only image files are allowed'), ok);
}

function makeUploader(uploadDir) {
  return multer({
    storage: makeStorage(uploadDir),
    fileFilter: imageOnly,
    limits: { fileSize: 5 * 1024 * 1024 }
  });
}

module.exports = { makeUploader };
