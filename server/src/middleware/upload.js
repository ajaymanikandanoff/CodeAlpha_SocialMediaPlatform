import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ApiError } from '../utils/ApiError.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(here, '../../uploads');
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${randomUUID()}${extension}`);
  },
});

function fileFilter(_req, file, cb) {
  if (!allowedTypes.has(file.mimetype)) {
    return cb(new ApiError(415, 'Only JPEG, PNG, WebP, GIF and AVIF images are allowed'));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024, files: 6 },
});

export const uploadImages = upload.array('images', 6);
export const uploadSingleImage = upload.single('file');
export const uploadAvatar = upload.single('avatar');
export const uploadCover = upload.single('cover');

export { uploadDir };
