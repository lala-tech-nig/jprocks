const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    city: { type: String, required: true },
    title: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    mapUrl: { type: String, default: '' },
    isHeadOffice: { type: Boolean, default: false },
  },
  { _id: false }
);

const heroSlideSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    category: { type: String, default: '' },
    badge: { type: String, default: '' },
    description: { type: String, default: '' },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    imageUrl: { type: String, required: true },
    videoUrl: { type: String, default: '' },
    posterUrl: { type: String, default: '' },
    mediaPublicId: { type: String, default: '' },
    ctaText: { type: String, default: 'Explore Products' },
    ctaLink: { type: String, default: '/products.html' },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const offeringSchema = new mongoose.Schema(
  {
    number: { type: String, default: '01' },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    imageUrl: { type: String, default: '' },
    mediaPublicId: { type: String, default: '' },
    items: [
      {
        name: { type: String, required: true },
        description: { type: String, default: '' },
      },
    ],
  },
  { _id: false }
);

const simpleCardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    icon: { type: String, default: 'sparkles' },
  },
  { _id: false }
);

const marqueeBrandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: '' },
    logoUrl: { type: String, required: true },
    href: { type: String, default: '/products.html' },
  },
  { _id: false }
);

const mediaReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    tag: { type: String, default: 'Showroom Reel' },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    mediaUrl: { type: String, required: true },
    posterUrl: { type: String, default: '' },
    linkUrl: { type: String, default: '/products.html' },
  },
  { _id: false }
);

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'main' },
    brand: {
      companyName: { type: String, default: 'JP Rocks International' },
      shortName: { type: String, default: 'JP ROCKS' },
      tagline: { type: String, default: 'Building Finishes • Solar Power • Real Estate' },
      foundedYear: { type: Number, default: 2014 },
      logoUrl: { type: String, default: '' },
      logoPublicId: { type: String, default: '' },
      primaryColor: { type: String, default: '#721C24' },
      secondaryColor: { type: String, default: '#FFFFFF' },
      accentColor: { type: String, default: '#C59B48' },
    },
    contact: {
      email: { type: String, default: 'info@jprocksinternational.com' },
      salesEmail: { type: String, default: 'sales@jprocksinternational.com' },
      phonePrimary: { type: String, default: '+234 800 577 6257' },
      phoneSecondary: { type: String, default: '+234 803 000 0000' },
      whatsapp: { type: String, default: '+2348005776257' },
      workingHours: { type: String, default: 'Mon – Sat: 8:00 AM – 6:00 PM' },
      locations: [locationSchema],
    },
    socials: {
      facebook: { type: String, default: 'https://facebook.com' },
      instagram: { type: String, default: 'https://instagram.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
      twitter: { type: String, default: 'https://x.com' },
      youtube: { type: String, default: '' },
    },
    heroSettings: {
      autoplayIntervalMs: { type: Number, default: 5500 },
      eyebrow: { type: String, default: 'Since 2014 • Lagos • Owerri • Port Harcourt' },
    },
    heroSlides: [heroSlideSchema],
    stats: [
      {
        label: { type: String, required: true },
        value: { type: String, required: true },
        suffix: { type: String, default: '' },
      },
    ],
    brandMarquee: {
      eyebrow: { type: String, default: 'Global Supply & OEM Network' },
      title: { type: String, default: 'Brands We Work With' },
      subtitle: {
        type: String,
        default: 'Direct manufacturer alliances powering Nigeria’s finest residential, commercial, and solar projects.',
      },
      topRowBrands: [marqueeBrandSchema],
      bottomRowBrands: [marqueeBrandSchema],
    },
    mediaShowcase: {
      eyebrow: { type: String, default: 'Visual Experience' },
      title: { type: String, default: 'Inside Our Finishes, Solar & Architectural Projects' },
      subtitle: {
        type: String,
        default: 'High-definition project reels, showroom tours, and real material showcases curated across Nigeria.',
      },
      reels: [mediaReelSchema],
    },
    about: {
      headline: { type: String, default: 'Refined Living & Modern Infrastructure' },
      intro: { type: String, default: '' },
      storyTitle: { type: String, default: 'Our Story' },
      storyParagraphs: [{ type: String }],
      leadershipSummary: { type: String, default: '' },
      mdQuoteTitle: { type: String, default: 'Message from the MD/CEO' },
      mdQuote: { type: String, default: '' },
      mdQuoteAuthor: { type: String, default: 'High Chief Declan Oguine' },
      mdQuoteRole: { type: String, default: 'Managing Director & Chief Executive Officer' },
      mdImageUrl: { type: String, default: '' },
      mdImagePublicId: { type: String, default: '' },
      showroomMediaUrl: { type: String, default: '/assets/images/showroom-lagos.svg' },
      showroomMediaType: { type: String, enum: ['image', 'video'], default: 'image' },
      showroomMediaPublicId: { type: String, default: '' },
    },
    missionVisionValues: {
      missionTitle: { type: String, default: 'Mission' },
      missionText: { type: String, default: '' },
      visionTitle: { type: String, default: 'Vision' },
      visionText: { type: String, default: '' },
      coreValues: [simpleCardSchema],
    },
    offerings: [offeringSchema],
    whoWeServe: [simpleCardSchema],
    whyChooseUs: [simpleCardSchema],
    pageBanners: {
      about: {
        title: { type: String, default: 'About JP Rocks International' },
        subtitle: { type: String, default: '' },
      },
      products: {
        title: { type: String, default: 'Our Product Catalog' },
        subtitle: { type: String, default: '' },
      },
      partners: {
        title: { type: String, default: 'Our Global & Strategic Partners' },
        subtitle: { type: String, default: '' },
      },
      gallery: {
        title: { type: String, default: 'Showroom & Project Gallery' },
        subtitle: { type: String, default: '' },
      },
      staff: {
        title: { type: String, default: 'Executive Leadership & Team' },
        subtitle: { type: String, default: '' },
      },
      contact: {
        title: { type: String, default: 'Contact & Showrooms' },
        subtitle: { type: String, default: '' },
      },
    },
    footer: {
      summaryText: { type: String, default: '' },
      copyrightText: { type: String, default: '© 2026 JP Rocks International. All rights reserved.' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteContent', siteContentSchema);
