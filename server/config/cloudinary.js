const cloudinary = require('cloudinary').v2;

function initCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_URL } =
    process.env;

  if (CLOUDINARY_URL) {
    cloudinary.config({ secure: true });
    return;
  }

  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
  }
}

initCloudinary();

function isCloudinaryConfigured() {
  const cfg = cloudinary.config();
  return Boolean(cfg.cloud_name && cfg.api_key && cfg.api_secret);
}

function getCloudinaryStatus() {
  const cfg = cloudinary.config();
  return {
    configured: isCloudinaryConfigured(),
    cloudName: cfg.cloud_name || '',
    rootFolder: process.env.CLOUDINARY_FOLDER || 'jprocks',
  };
}

/**
 * Streams an in-memory file buffer (image or video) directly to Cloudinary.
 */
function uploadMediaBuffer(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured()) {
      return reject(
        Object.assign(
          new Error(
            'Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
          ),
          { status: 503 }
        )
      );
    }

    const rootFolder = process.env.CLOUDINARY_FOLDER || 'jprocks';
    const subFolder = String(options.folder || 'general')
      .replace(/[^a-z0-9/_-]/gi, '')
      .toLowerCase();

    const uploadOptions = {
      folder: `${rootFolder}/${subFolder}`,
      resource_type: 'auto',
      use_filename: true,
      unique_filename: true,
    };

    const stream = cloudinary.uploader.upload_stream(uploadOptions, (err, result) => {
      if (err) return reject(err);

      const isVideo = result.resource_type === 'video';
      const thumbnailUrl = isVideo
        ? cloudinary.url(result.public_id, {
            resource_type: 'video',
            format: 'jpg',
            start_offset: 'auto',
            transformation: [{ width: 960, crop: 'limit', quality: 'auto' }],
          })
        : cloudinary.url(result.public_id, {
            resource_type: 'image',
            transformation: [{ width: 960, crop: 'limit', fetch_format: 'auto', quality: 'auto' }],
          });

      resolve({
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type,
        format: result.format,
        bytes: result.bytes,
        width: result.width || 0,
        height: result.height || 0,
        duration: result.duration || 0,
        thumbnailUrl,
      });
    });

    stream.end(buffer);
  });
}

/**
 * Deletes an asset from Cloudinary if configured and publicId is provided.
 */
async function deleteMedia(publicId, resourceType = 'image') {
  if (!publicId || !isCloudinaryConfigured()) return null;
  try {
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.warn(`[Cloudinary Delete Warning] ${publicId}:`, err.message);
    return null;
  }
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  getCloudinaryStatus,
  uploadMediaBuffer,
  deleteMedia,
};
