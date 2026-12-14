const MediaAsset = require('../models/MediaAsset');
const {
  uploadMediaBuffer,
  deleteMedia,
  getCloudinaryStatus,
} = require('../config/cloudinary');

exports.getStatus = (_req, res) => {
  res.json(getCloudinaryStatus());
};

exports.uploadMedia = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: 'No image or video file provided.' });
    }

    const folder = req.body.folder || req.query.folder || 'general';
    const result = await uploadMediaBuffer(file.buffer, { folder });

    const asset = await MediaAsset.findOneAndUpdate(
      { publicId: result.publicId },
      {
        title: req.body.title || file.originalname,
        folder,
        url: result.url,
        thumbnailUrl: result.thumbnailUrl,
        publicId: result.publicId,
        resourceType: result.resourceType,
        format: result.format,
        bytes: result.bytes,
        width: result.width,
        height: result.height,
        duration: result.duration,
      },
      { upsert: true, new: true }
    ).lean();

    res.status(201).json(asset);
  } catch (err) {
    next(err);
  }
};

exports.listLibrary = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.resourceType && req.query.resourceType !== 'all') {
      query.resourceType = req.query.resourceType;
    }
    if (req.query.folder && req.query.folder !== 'all') {
      query.folder = req.query.folder;
    }
    const assets = await MediaAsset.find(query).sort({ createdAt: -1 }).lean();
    res.json(assets);
  } catch (err) {
    next(err);
  }
};

exports.deleteAsset = async (req, res, next) => {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Media asset not found.' });
    }
    await deleteMedia(asset.publicId, asset.resourceType);
    await asset.deleteOne();
    res.json({ message: 'Media asset deleted from Cloudinary and library.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};
