const { deleteMedia } = require('../config/cloudinary');

/**
 * Creates standardized list, create, update, and delete Express handlers
 * for CMS-managed Mongoose collections.
 */
function createCrudController(Model, options = {}) {
  const { defaultSort = { order: 1, createdAt: -1 }, filterFields = [] } = options;

  return {
    list: async (req, res, next) => {
      try {
        const query = {};
        if (!req.query.includeInactive) {
          if (Model.schema.path('isActive')) {
            query.isActive = true;
          }
        }
        for (const field of filterFields) {
          if (req.query[field] && req.query[field] !== 'All') {
            query[field] = req.query[field];
          }
        }
        const items = await Model.find(query).sort(defaultSort).lean();
        res.json(items);
      } catch (err) {
        next(err);
      }
    },

    getOne: async (req, res, next) => {
      try {
        const item = await Model.findById(req.params.id).lean();
        if (!item) {
          return res.status(404).json({ message: `${Model.modelName} not found.` });
        }
        res.json(item);
      } catch (err) {
        next(err);
      }
    },

    create: async (req, res, next) => {
      try {
        const created = await Model.create(req.body);
        res.status(201).json(created);
      } catch (err) {
        next(err);
      }
    },

    update: async (req, res, next) => {
      try {
        const updated = await Model.findByIdAndUpdate(req.params.id, req.body, {
          new: true,
          runValidators: true,
        });
        if (!updated) {
          return res.status(404).json({ message: `${Model.modelName} not found.` });
        }
        res.json(updated);
      } catch (err) {
        next(err);
      }
    },

    remove: async (req, res, next) => {
      try {
        const deleted = await Model.findByIdAndDelete(req.params.id);
        if (!deleted) {
          return res.status(404).json({ message: `${Model.modelName} not found.` });
        }
        // Clean up Cloudinary asset if tracked
        const publicId = deleted.mediaPublicId || deleted.imagePublicId || deleted.logoPublicId;
        if (publicId) {
          await deleteMedia(publicId, deleted.mediaType === 'video' ? 'video' : 'image');
        }
        res.json({ message: `${Model.modelName} deleted successfully.`, id: req.params.id });
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = createCrudController;
