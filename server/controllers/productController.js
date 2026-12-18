const mongoose = require('mongoose');
const Product = require('../models/Product');
const { deleteMedia } = require('../config/cloudinary');

function makeSlug(name) {
  return String(name || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

exports.listProducts = async (req, res, next) => {
  try {
    const { category, brand, tier, inStock, search, featured, hero, sort } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }
    if (brand && brand !== 'All') {
      query.brand = brand;
    }
    if (tier && tier !== 'All') {
      query.tier = tier;
    }
    if (inStock === 'true') {
      query.inStock = true;
    }
    if (featured === 'true') {
      query.isFeatured = true;
    }
    if (hero === 'true') {
      query.featuredInHero = true;
    }
    if (search && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { name: rx },
        { shortDescription: rx },
        { brand: rx },
        { category: rx },
        { sku: rx },
        { tags: rx },
      ];
    }

    const sortMap = {
      order: { order: 1, createdAt: -1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      brand_asc: { brand: 1, name: 1 },
      newest: { createdAt: -1 },
    };

    const products = await Product.find(query)
      .sort(sortMap[sort] || sortMap.order)
      .lean();
    res.json(products);
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug };

    const product = await Product.findOne(query).lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    const baseSlug = makeSlug(payload.slug || payload.name);
    let slug = baseSlug;
    let suffix = 1;
    while (await Product.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }
    payload.slug = slug;

    const product = await Product.create(payload);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) {
      payload.slug = makeSlug(payload.name);
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (deleted.mediaPublicId) {
      await deleteMedia(deleted.mediaPublicId, deleted.mediaType === 'video' ? 'video' : 'image');
    }
    if (deleted.videoPublicId) {
      await deleteMedia(deleted.videoPublicId, 'video');
    }
    if (Array.isArray(deleted.mediaAssets)) {
      await Promise.all(
        deleted.mediaAssets
          .filter((a) => a.publicId)
          .map((a) => deleteMedia(a.publicId, a.resourceType || 'image'))
      );
    }
    res.json({ message: 'Product deleted successfully.', id: req.params.id });
  } catch (err) {
    next(err);
  }
};
