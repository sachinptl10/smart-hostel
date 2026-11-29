const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../../uploads/complaints');
const profileUploadDir = path.join(__dirname, '../../uploads/profiles');
fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(profileUploadDir, { recursive: true });

const makeDiskStorage = (dir, prefix) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '.jpg') || '.jpg';
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      cb(null, `${prefix}-${uniqueSuffix}${ext}`);
    },
  });

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const uploadComplaintPhoto = multer({
  storage: makeDiskStorage(uploadDir, 'complaint'),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per photo
});

const uploadProfilePhoto = multer({
  storage: makeDiskStorage(profileUploadDir, 'profile'),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per photo
});

module.exports = { uploadComplaintPhoto, uploadProfilePhoto };
