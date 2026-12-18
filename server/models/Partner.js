const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Global Manufacturer' },
    country: { type: String, default: '' },
    headquarters: { type: String, default: '' },
    partnershipTier: { type: String, default: 'Strategic Partner' },
    partnerSince: { type: String, default: '2018' },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    productLines: [{ type: String }],
    logoUrl: { type: String, default: '' },
    logoPublicId: { type: String, default: '' },
    websiteUrl: { type: String, default: '' },
    isFeatured: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Partner', partnerSchema);
