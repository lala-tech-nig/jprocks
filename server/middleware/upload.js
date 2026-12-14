const multer = require('multer');

// Store uploads in memory so buffers stream directly to Cloudinary
const storage = multer.memoryStorage();

const allowedTypes = new Set([
  // Images
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/gif',
  'image/avif',
  // Videos
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'video/ogg',
]);

function fileFilter(_req, file, cb) {
  if (allowedTypes.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Unsupported file type. Allowed formats: JPG, PNG, WEBP, SVG, GIF, AVIF, MP4, WEBM, MOV, OGG.'
      )
    );
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 60 * 1024 * 1024 }, // 60 MB limit for high-res product & showroom videos
});

module.exports = upload;
