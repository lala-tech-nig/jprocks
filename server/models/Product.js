const mongoose = require('mongoose');

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const productMediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    publicId: { type: String, default: '' },
    resourceType: { type: String, enum: ['image', 'video'], default: 'image' },
    caption: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Sanitary Wares',
        'Empolo Products',
        'Bathroom Accessories',
        'Turkey Doors',
        'Tiles',
        'Solar Power Solutions',
        'Real Estate Development',
      ],
    },
    brand: { type: String, default: 'JP Rocks Signature' },
    sku: { type: String, default: '' },
    tier: {
      type: String,
      enum: ['Flagship', 'Luxury', 'Commercial', 'Residential', 'Estate'],
      default: 'Flagship',
    },
    originCountry: { type: String, default: 'Global Certified' },
    warranty: { type: String, default: '5-Year Manufacturer Warranty' },
    dimensions: { type: String, default: '' },
    finishOptions: [{ type: String }],
    tags: [{ type: String }],
    rating: { type: Number, default: 4.9 },
    shortDescription: { type: String, required: true },
    description: { type: String, default: '' },
    specifications: [specificationSchema],
    features: [{ type: String }],
    priceLabel: { type: String, default: 'Request Quote' },
    badge: { type: String, default: '' },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    imageUrl: { type: String, required: true },
    mediaPublicId: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    videoPublicId: { type: String, default: '' },
    galleryImages: [{ type: String }],
    mediaAssets: [productMediaSchema],
    featuredInHero: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
