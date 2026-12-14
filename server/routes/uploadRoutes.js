const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const mediaController = require('../controllers/mediaController');
const { requireAuth } = require('../middleware/auth');

// Accept either 'file' or 'image' field name so all upload forms work seamlessly
function acceptSingleMedia(req, res, next) {
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'image', maxCount: 1 },
  ])(req, res, (err) => {
    if (err) return next(err);
    req.file = req.files?.file?.[0] || req.files?.image?.[0] || null;
    next();
  });
}

router.get('/status', requireAuth, mediaController.getStatus);
router.get('/library', requireAuth, mediaController.listLibrary);
router.post('/', requireAuth, acceptSingleMedia, mediaController.uploadMedia);
router.delete('/:id', requireAuth, mediaController.deleteAsset);

module.exports = router;
