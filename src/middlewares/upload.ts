import multer from 'multer';
import { Request } from 'express';
import {InvariantError} from '../utils/errors';

const storage = multer.memoryStorage();

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new InvariantError('File type must be an image'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 512000, // 512 KB
  },
});

export default upload;
