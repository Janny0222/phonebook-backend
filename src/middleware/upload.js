// backend/src/middleware/upload.js
import multer from 'multer';
import { uploadToCloudinary } from '../lib/cloudinary.js';

// Store in memory so we can pipe buffer to Cloudinary
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter(_req, file, cb) {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  },
});

export { uploadToCloudinary };
