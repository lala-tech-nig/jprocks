const SiteContent = require('../models/SiteContent');
const Product = require('../models/Product');
const Staff = require('../models/Staff');
const Partner = require('../models/Partner');
const GalleryItem = require('../models/GalleryItem');
const Inquiry = require('../models/Inquiry');

const ALLOWED_SITE_SECTIONS = [
  'brand',
  'contact',
  'socials',
  'heroSettings',
  'heroSlides',
  'stats',
  'brandMarquee',
  'mediaShowcase',
  'about',
  'missionVisionValues',
  'offerings',
  'whoWeServe',
  'whyChooseUs',
  'pageBanners',
  'footer',
];

exports.getSiteContent = async (_req, res, next) => {
  try {
    const site = await SiteContent.findOne({ key: 'main' }).lean();
    if (!site) {
      return res.status(404).json({ message: 'Site content has not been initialized.' });
    }
    res.json(site);
  } catch (err) {
    next(err);
  }
};

exports.updateSiteContent = async (req, res, next) => {
  try {
    const updates = {};
    for (const key of ALLOWED_SITE_SECTIONS) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updated = await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.getDashboardSummary = async (_req, res, next) => {
  try {
    const [products, staff, partners, gallery, inquiries, newInquiries] = await Promise.all([
      Product.countDocuments(),
      Staff.countDocuments(),
      Partner.countDocuments(),
      GalleryItem.countDocuments(),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: 'new' }),
    ]);

    const recentInquiries = await Inquiry.find().sort({ createdAt: -1 }).limit(5).lean();

    res.json({
      counts: {
        products,
        staff,
        partners,
        gallery,
        inquiries,
        newInquiries,
      },
      recentInquiries,
    });
  } catch (err) {
    next(err);
  }
};
