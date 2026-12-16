const fs = require('fs');
const path = require('path');
const { randomBytes } = require('crypto');
const multer = require('multer');

const uploadDirectory = path.join(__dirname, '../../uploads/products');
const projectUploadDirectory = path.join(__dirname, '../../uploads/projects');
fs.mkdirSync(uploadDirectory, { recursive: true });
fs.mkdirSync(projectUploadDirectory, { recursive: true });

const createStorage = (directory, fallbackName) => multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, directory),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const safeName = path
      .basename(file.originalname, extension)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || fallbackName;

    callback(null, `${safeName}-${Date.now()}-${randomBytes(4).toString('hex')}${extension}`);
  },
});

const createUpload = (directory, fallbackName) => multer({
  storage: createStorage(directory, fallbackName),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) {
      return callback(new Error('Only image files are allowed'));
    }

    return callback(null, true);
  },
});

const upload = createUpload(uploadDirectory, 'product-image');
const projectUpload = createUpload(projectUploadDirectory, 'project-photo');

const uploadProductImage = (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Image must be 5 MB or smaller',
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to upload image',
    });
  });
};

const uploadProjectPhotos = (req, res, next) => {
  projectUpload.array('images', 10)(req, res, (error) => {
    if (!error) {
      return next();
    }

    const message = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE'
      ? 'Each project photo must be 5 MB or smaller'
      : error.message || 'Unable to upload project photos';
    return res.status(400).json({ success: false, message });
  });
};

module.exports = {
  uploadDirectory,
  projectUploadDirectory,
  uploadProductImage,
  uploadProjectPhotos,
};