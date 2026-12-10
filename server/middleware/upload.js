// Receives the item photo from the form and enforces the photo rules:
// only JPG, PNG or WebP, and at most 5 MB. The photo is kept in memory
// briefly and then sent to Supabase Storage by the controller.
import multer from 'multer';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_PHOTO_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PHOTO_BYTES, files: 1, fields: 20 },
  fileFilter(req, file, accept) {
    if (ALLOWED_PHOTO_TYPES[file.mimetype]) {
      accept(null, true);
    } else {
      const error = new Error('Photo must be a JPG, PNG or WebP image.');
      error.code = 'INVALID_PHOTO_TYPE';
      accept(error);
    }
  },
}).single('photo');

function badRequest(field, message) {
  const error = new Error('Please fix the highlighted fields.');
  error.status = 400;
  error.details = { [field]: message };
  return error;
}

// Wraps multer so photo problems come back as clear 400 messages
// in the same format as the other validation errors.
export function uploadPhoto(req, res, next) {
  multerUpload(req, res, (err) => {
    if (!err) return next();

    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(badRequest('photo', 'Photo must be 5 MB or smaller.'));
    }
    if (err.code === 'INVALID_PHOTO_TYPE') {
      return next(badRequest('photo', err.message));
    }
    if (err instanceof multer.MulterError) {
      return next(badRequest('photo', 'Please upload exactly one photo using the "photo" field.'));
    }
    return next(err);
  });
}
