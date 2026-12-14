const mongoose = require('mongoose');

const galleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Lagos Showroom',
        'Owerri Showroom',
        'Port Harcourt Hub',
        'Sanitary & Empolo',
        'Turkey Doors',
        'Tiles & Finishes',
        'Solar Installations',
        'Real Estate Projects',
      ],
    },
    location: { type: String, default: 'Lagos, Nigeria' },
    caption: { type: String, default: '' },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    imageUrl: { type: String, required: true },
    videoUrl: { type: String, default: '' },
    mediaPublicId: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GalleryItem', galleryItemSchema);
