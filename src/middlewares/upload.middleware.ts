import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import { Request } from 'express';
import { generateUniqueFilename, ensureDirectoryExists, ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES, ALLOWED_DOCUMENT_TYPES } from '../utils/file.util';
import { BadRequestError } from '../utils/errors.util';

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '10485760'); // 10MB default

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
ensureDirectoryExists(uploadsDir);
ensureDirectoryExists(path.join(uploadsDir, 'images'));
ensureDirectoryExists(path.join(uploadsDir, 'videos'));
ensureDirectoryExists(path.join(uploadsDir, 'documents'));

// Configure storage
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    let folder = 'uploads';

    if (file.mimetype.startsWith('image/')) {
      folder = path.join(uploadsDir, 'images');
    } else if (file.mimetype.startsWith('video/')) {
      folder = path.join(uploadsDir, 'videos');
    } else {
      folder = path.join(uploadsDir, 'documents');
    }

    cb(null, folder);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    const uniqueFilename = generateUniqueFilename(file.originalname);
    cb(null, uniqueFilename);
  }
});

// Image file filter
const imageFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestError('Only image files are allowed (JPEG, PNG, GIF, WebP)'));
  }
};

// Video file filter
const videoFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (ALLOWED_VIDEO_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestError('Only video files are allowed (MP4, MPEG, MOV, AVI)'));
  }
};

// Document file filter
const documentFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestError('Only document files are allowed (PDF, DOC, DOCX)'));
  }
};

// General file filter
const generalFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  const allowedTypes = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_DOCUMENT_TYPES];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestError('File type not allowed'));
  }
};

/**
 * Upload single image
 */
export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: MAX_FILE_SIZE
  }
}).single('image');

/**
 * Upload single avatar
 */
export const uploadAvatar = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB for avatars
  }
}).single('avatar');

/**
 * Upload single video
 */
export const uploadVideo = multer({
  storage,
  fileFilter: videoFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB for videos
  }
}).single('video');

/**
 * Upload single document
 */
export const uploadDocument = multer({
  storage,
  fileFilter: documentFilter,
  limits: {
    fileSize: MAX_FILE_SIZE
  }
}).single('document');

/**
 * Upload multiple files
 */
export const uploadMultiple = multer({
  storage,
  fileFilter: generalFilter,
  limits: {
    fileSize: MAX_FILE_SIZE
  }
}).array('files', 10); // Max 10 files

/**
 * Upload any file
 */
export const uploadAny = multer({
  storage,
  fileFilter: generalFilter,
  limits: {
    fileSize: MAX_FILE_SIZE
  }
}).any();

export default {
  uploadImage,
  uploadAvatar,
  uploadVideo,
  uploadDocument,
  uploadMultiple,
  uploadAny
};
