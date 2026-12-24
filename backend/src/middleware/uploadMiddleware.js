import multer from 'multer';

import environment from '../config/environment.js';
import { ALLOWED_IMAGE_MIME_TYPES } from '../services/attachmentStorage.js';
import AppError from '../utils/AppError.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: environment.uploads.maxFileSizeBytes,
    files: 1,
  },
  fileFilter(req, file, callback) {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      callback(new AppError('Only JPEG, PNG, and WebP images are allowed', 400));
      return;
    }

    callback(null, true);
  },
});


export default function uploadTaskAttachment(req, res, next) {
  upload.single('attachment')(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(
          new AppError(
            `Attachment image must be ${environment.uploads.maxFileSizeMb} MB or smaller`,
            413
          )
        );
      }

      if (error.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(
          new AppError('Upload one image using the "attachment" field', 400)
        );
      }

      return next(new AppError('Invalid attachment upload', 400));
    }

    return next(error);
  });
}
