const assert = require('assert');
const fs = require('fs');
const path = require('path');

// 1. Verify all server models, controllers, and routes load cleanly
require('../config/cloudinary');
const SiteContent = require('../models/SiteContent');
const Product = require('../models/Product');
const Staff = require('../models/Staff');
const Partner = require('../models/Partner');
const GalleryItem = require('../models/GalleryItem');
const MediaAsset = require('../models/MediaAsset');
const productController = require('../controllers/productController');
require('../controllers/siteController');
require('../controllers/mediaController');
require('../routes/productRoutes');
require('../routes/partnerRoutes');
require('../routes/staffRoutes');
require('../routes/siteRoutes');

// 2. Verify all local logo SVG assets referenced by seedData.js exist
const seedSource = fs.readFileSync(path.join(__dirname, '..', 'seed', 'seedData.js'), 'utf8');
const logoRefs = [...new Set([...seedSource.matchAll(/\/assets\/logos\/([a-z0-9-]+\.svg)/g)].map((m) => m[1]))];
assert(logoRefs.length >= 10, `Expected at least 10 brand logos, found ${logoRefs.length}`);
for (const file of logoRefs) {
  const fullPath = path.join(__dirname, '..', '..', 'client', 'assets', 'logos', file);
  assert(fs.existsSync(fullPath), `Missing brand logo SVG: ${fullPath}`);
}

// 3. Verify Product filtering controller builds accurate Mongo queries for advanced filters
async function runControllerFilterTests() {
  const capturedQueries = [];
  const capturedSorts = [];

  const originalFind = Product.find;
  Product.find = (query) => {
    capturedQueries.push(query);
    return {
      sort(sortObj) {
        capturedSorts.push(sortObj);
        return {
          lean: async () => [],
        };
      },
    };
  };

  try {
    const fakeRes = { json: () => {} };
    const noopNext = (err) => {
      if (err) throw err;
    };

    await productController.listProducts(
      {
        query: {
          category: 'Solar Power Solutions',
          brand: 'Deye',
          tier: 'Flagship',
          inStock: 'true',
          search: '10kW',
          sort: 'name_asc',
        },
      },
      fakeRes,
      noopNext
    );

    assert.strictEqual(capturedQueries.length, 1);
    assert.strictEqual(capturedQueries[0].category, 'Solar Power Solutions');
    assert.strictEqual(capturedQueries[0].brand, 'Deye');
    assert.strictEqual(capturedQueries[0].tier, 'Flagship');
    assert.strictEqual(capturedQueries[0].inStock, true);
    assert(Array.isArray(capturedQueries[0].$or), 'Expected multi-field search $or array');
    assert.deepStrictEqual(capturedSorts[0], { name: 1 });
  } finally {
    Product.find = originalFind;
  }
}

// 4. Verify Mongoose Schema validation for Product, Partner & SiteContent brandMarquee
function runSchemaValidationTests() {
  const validProd = new Product({
    name: 'Test Empolo Rimless WC',
    slug: 'test-empolo-rimless-wc',
    category: 'Empolo Products',
    brand: 'Empolo',
    tier: 'Flagship',
    originCountry: 'Global',
    shortDescription: 'Rimless tornado WC',
    imageUrl: 'https://images.unsplash.com/photo-1760067537877-dd4d2722c649',
  });
  const prodErr = validProd.validateSync();
  assert.ifError(prodErr);

  const validPartner = new Partner({
    name: 'GROHE',
    category: 'German Brassware',
    partnershipTier: 'Premium Specification Partner',
    partnerSince: '2017',
    description: 'Precision bathroom fittings',
    logoUrl: '/assets/logos/grohe.svg',
    highlights: ['SilkMove ceramic cartridges'],
    productLines: ['Bathroom Accessories'],
  });
  const partnerErr = validPartner.validateSync();
  assert.ifError(partnerErr);

  const validSite = new SiteContent({
    brandMarquee: {
      topRowBrands: [{ name: 'Empolo', logoUrl: '/assets/logos/empolo.svg' }],
      bottomRowBrands: [{ name: 'Deye', logoUrl: '/assets/logos/deye.svg' }],
    },
  });
  const siteErr = validSite.validateSync();
  assert.ifError(siteErr);
}

(async () => {
  await runControllerFilterTests();
  runSchemaValidationTests();
  console.log(`VERIFIED: ${logoRefs.length} brand logos, schemas, and advanced product filter tests PASSED.`);
})();
