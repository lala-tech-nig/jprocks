const bcrypt = require('bcryptjs');
const SiteContent = require('../models/SiteContent');
const Product = require('../models/Product');
const Staff = require('../models/Staff');
const Partner = require('../models/Partner');
const GalleryItem = require('../models/GalleryItem');
const AdminUser = require('../models/AdminUser');

// Verified real high-resolution architectural, bathroom, door, tile, solar & villa photography
const MEDIA = {
  bathSuite: 'https://images.unsplash.com/photo-1760067537877-dd4d2722c649?auto=format&fit=crop&w=1400&q=85',
  bathModern: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1400&q=85',
  bathTubLight: 'https://images.unsplash.com/photo-1776525433347-13ffc965601a?auto=format&fit=crop&w=1400&q=85',
  bathTubWhite: 'https://images.unsplash.com/photo-1556228578-d3984a1f7e71?auto=format&fit=crop&w=1400&q=85',
  bathTubMin: 'https://images.unsplash.com/photo-1628214460395-01a588b6fc55?auto=format&fit=crop&w=1400&q=85',
  bathHotel: 'https://images.unsplash.com/photo-1722152632135-65bbeb4651a2?auto=format&fit=crop&w=1400&q=85',
  bathFull: 'https://images.unsplash.com/photo-1722247481379-e798ed9f4b97?auto=format&fit=crop&w=1400&q=85',
  faucetSink: 'https://images.unsplash.com/photo-1556227702-b89ac3b94ff9?auto=format&fit=crop&w=1400&q=85',
  showerGlass: 'https://images.unsplash.com/photo-1794999246173-6a262ce1769a?auto=format&fit=crop&w=1400&q=85',
  turkeyDoor1: 'https://plus.unsplash.com/premium_photo-1755742204261-b19d85b5bffe?auto=format&fit=crop&w=1400&q=85',
  turkeyDoor2: 'https://plus.unsplash.com/premium_photo-1676321046448-e491b205c21c?auto=format&fit=crop&w=1400&q=85',
  turkeyDoor3: 'https://plus.unsplash.com/premium_photo-1687960116970-1c16124c5ade?auto=format&fit=crop&w=1400&q=85',
  marbleTiles1: 'https://plus.unsplash.com/premium_photo-1701192799337-d93f93714b4e?auto=format&fit=crop&w=1400&q=85',
  marbleTiles2: 'https://plus.unsplash.com/premium_photo-1671707015811-0e421faf9e69?auto=format&fit=crop&w=1400&q=85',
  solarRoof1: 'https://images.unsplash.com/photo-1655300283247-6b1924b1d152?auto=format&fit=crop&w=1400&q=85',
  solarRoof2: 'https://images.unsplash.com/photo-1655300283246-1ef0317a565d?auto=format&fit=crop&w=1400&q=85',
  solarBattery: 'https://plus.unsplash.com/premium_photo-1764687973550-c414ea83f76d?auto=format&fit=crop&w=1400&q=85',
  solarHome: 'https://images.unsplash.com/photo-1780445392694-c95056ed12e2?auto=format&fit=crop&w=1400&q=85',
  luxuryVilla: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1400&q=85',
};

const BRAND_MARQUEE_DEFAULT = {
  eyebrow: 'Global Supply & OEM Network',
  title: 'Brands We Work With',
  subtitle:
    'Direct partnerships with world-leading sanitary, architectural door, porcelain surface, and solar engineering manufacturers.',
  topRowBrands: [
    {
      name: 'Empolo Sanitary Ware',
      category: 'Luxury Bathroom Suites',
      logoUrl: '/assets/logos/empolo.svg',
      href: '/products.html?brand=Empolo',
    },
    {
      name: 'GROHE',
      category: 'German Brassware & Showers',
      logoUrl: '/assets/logos/grohe.svg',
      href: '/products.html?brand=GROHE',
    },
    {
      name: 'KOHLER',
      category: 'Smart Bath & Sanitary',
      logoUrl: '/assets/logos/kohler.svg',
      href: '/products.html?brand=KOHLER',
    },
    {
      name: 'RAK Ceramics',
      category: 'Rectified Porcelain Slabs',
      logoUrl: '/assets/logos/rak-ceramics.svg',
      href: '/products.html?brand=RAK%20Ceramics',
    },
    {
      name: 'PORCELANOSA',
      category: 'Architectural Surfaces',
      logoUrl: '/assets/logos/porcelanosa.svg',
      href: '/products.html?brand=Porcelanosa',
    },
  ],
  bottomRowBrands: [
    {
      name: 'Kale Kilit',
      category: 'Multi-Point Security Locks',
      logoUrl: '/assets/logos/kale-kilit.svg',
      href: '/products.html?brand=Kale%20Kilit',
    },
    {
      name: 'Anatolia Doors',
      category: 'Imported Turkish Armored Doors',
      logoUrl: '/assets/logos/anatolia-doors.svg',
      href: '/products.html?brand=Anatolia%20Steel%20%26%20Wood',
    },
    {
      name: 'Deye Inverter',
      category: 'Hybrid Solar Inverters',
      logoUrl: '/assets/logos/deye.svg',
      href: '/products.html?brand=Deye',
    },
    {
      name: 'JA Solar',
      category: 'Tier-1 Half-Cell PV Modules',
      logoUrl: '/assets/logos/ja-solar.svg',
      href: '/products.html?brand=JA%20Solar',
    },
    {
      name: 'Felicity Solar',
      category: 'LiFePO4 Battery Storage',
      logoUrl: '/assets/logos/felicity-solar.svg',
      href: '/products.html?brand=Felicity%20Solar',
    },
  ],
};

const MEDIA_SHOWCASE_DEFAULT = {
  eyebrow: 'Visual Experience • Photo & Video Showcase',
  title: 'Experience Every Finish Before You Build',
  subtitle:
    'Explore architectural bathroom installations, armored Turkish door craftsmanship, rectified porcelain rooms, and clean solar power deployments across Nigeria.',
  reels: [
    {
      title: 'Empolo & GROHE Master Bath Suites',
      subtitle: 'Rimless tornado ceramics, freestanding soaking tubs, and thermostatic brass rain showers.',
      tag: 'Sanitary & Bath',
      mediaType: 'image',
      mediaUrl: MEDIA.bathSuite,
      linkUrl: '/products.html?category=Empolo%20Products',
    },
    {
      title: 'Turkish Steel Armored Security Entryways',
      subtitle: '90mm reinforced steel-core doors fitted with Kale 164 multi-point locking cylinders.',
      tag: 'Turkey Doors',
      mediaType: 'image',
      mediaUrl: MEDIA.turkeyDoor1,
      linkUrl: '/products.html?category=Turkey%20Doors',
    },
    {
      title: 'RAK & Porcelanosa Large-Format Surfaces',
      subtitle: 'Laser-rectified 1200x600mm marble porcelain with <0.4% water absorption.',
      tag: 'Tiles & Slabs',
      mediaType: 'image',
      mediaUrl: MEDIA.marbleTiles1,
      linkUrl: '/products.html?category=Tiles',
    },
    {
      title: 'Deye, JA Solar & Felicity Hybrid Energy',
      subtitle: '24/7 uninterrupted solar and LiFePO4 battery storage engineered for homes and estates.',
      tag: 'Clean Solar Power',
      mediaType: 'image',
      mediaUrl: MEDIA.solarBattery,
      linkUrl: '/products.html?category=Solar%20Power%20Solutions',
    },
    {
      title: 'Turnkey Contemporary Real Estate',
      subtitle: 'Residential duplexes and commercial developments finished from foundation to detail.',
      tag: 'Real Estate',
      mediaType: 'image',
      mediaUrl: MEDIA.luxuryVilla,
      linkUrl: '/products.html?category=Real%20Estate%20Development',
    },
  ],
};

const REAL_HERO_SLIDES = [
  {
    title: 'Empolo & KOHLER Luxury Bathroom Suites',
    subtitle: 'Building & Bathroom Finishes',
    category: 'Empolo Products',
    badge: 'Flagship Showroom Collection',
    description:
      '360° nano-glazed rimless water closets, freestanding acrylic-stone bathtubs, and smart ceramic basins stocked directly in our Lagos and Owerri showrooms.',
    mediaType: 'image',
    imageUrl: MEDIA.bathSuite,
    ctaText: 'Explore Empolo Range',
    ctaLink: '/products.html?category=Empolo%20Products',
    order: 1,
    isActive: true,
  },
  {
    title: 'Precision-Crafted Turkish Armored Doors (Kale Lock)',
    subtitle: 'Architectural Entry Systems',
    category: 'Turkey Doors',
    badge: '90mm Armored Steel Core',
    description:
      'Heavy-duty walnut-clad Turkish security doors featuring Kale 256/164 multi-point central gearboxes, anti-snap 90mm cylinders, and rockwool acoustic insulation.',
    mediaType: 'image',
    imageUrl: MEDIA.turkeyDoor1,
    ctaText: 'View Turkey Doors',
    ctaLink: '/products.html?category=Turkey%20Doors',
    order: 2,
    isActive: true,
  },
  {
    title: 'RAK Ceramics & Porcelanosa Rectified Porcelain',
    subtitle: 'Interior & Exterior Surfaces',
    category: 'Tiles',
    badge: 'ISO 10545 Certified',
    description:
      'Large-format 1200x600mm Calacatta marble porcelain and architectural stone slabs with <0.4% water absorption and PEI Class 4 durability.',
    mediaType: 'image',
    imageUrl: MEDIA.marbleTiles1,
    ctaText: 'Browse Tile Collection',
    ctaLink: '/products.html?category=Tiles',
    order: 3,
    isActive: true,
  },
  {
    title: 'Deye 10kW Hybrid + JA Solar & Felicity 15kWh LFP',
    subtitle: 'Solar Power Solutions',
    category: 'Solar Power Solutions',
    badge: 'Tier-1 Clean Energy',
    description:
      'Complete 10kW hybrid solar packages pairing Deye IP65 inverters, JA Solar 550W half-cell arrays, and 6,000-cycle Felicity LiFePO4 battery storage.',
    mediaType: 'image',
    imageUrl: MEDIA.solarBattery,
    ctaText: 'Explore Solar Packages',
    ctaLink: '/products.html?category=Solar%20Power%20Solutions',
    order: 4,
    isActive: true,
  },
  {
    title: 'Enduring Residential & Commercial Real Estate',
    subtitle: 'Real Estate Development',
    category: 'Real Estate Development',
    badge: 'Foundation to Finish',
    description:
      'Contemporary Nigerian residences and commercial hubs finished with authentic Empolo sanitary wares, Turkish doors, porcelain tiles, and hybrid solar.',
    mediaType: 'image',
    imageUrl: MEDIA.luxuryVilla,
    ctaText: 'View Developments',
    ctaLink: '/products.html?category=Real%20Estate%20Development',
    order: 5,
    isActive: true,
  },
];

const REAL_PRODUCTS = [
  {
    name: 'Empolo Positano Rimless Wall-Hung Water Closet',
    slug: 'empolo-positano-rimless-wc',
    category: 'Empolo Products',
    brand: 'Empolo',
    sku: 'EMP-WH-530',
    tier: 'Flagship',
    originCountry: 'Global Flagship Line',
    warranty: '10-Year Ceramic Glaze Warranty',
    dimensions: '530 x 360 x 350 mm',
    finishOptions: ['Gloss Alpine White', 'Matte Black'],
    tags: ['Rimless', 'Tornado Flush', 'Nano-Glaze', 'Concealed Cistern'],
    rating: 4.9,
    shortDescription:
      'Rimless wall-hung ceramic WC with 360° tornado wash-down glaze, concealed cistern compatibility, and ultra-thin soft-close UF seat.',
    description:
      'Part of Empolo’s architectural sanitary suite, the Positano Rimless WC uses high-fired vitreous porcelain with 360° full nano-glaze coverage for effortless hygiene and silent dual-flush water efficiency.',
    specifications: [
      { label: 'Dimensions', value: '530 x 360 x 350 mm' },
      { label: 'Material', value: 'High-Fired Vitreous Porcelain (1280°C)' },
      { label: 'Flush Tech', value: 'Rimless Tornado Wash-Down (3L / 4.5L)' },
      { label: 'Outlet', value: 'Horizontal P-Trap / Concealed Frame' },
      { label: 'Seat Cover', value: 'Ultra-Slim Quick-Release Soft-Close UF' },
    ],
    features: [
      '360° antibacterial nano-glazed interior surface',
      'Rimless bowl eliminates hidden bacteria traps',
      'Compatible with Geberit & Empolo concealed frames',
    ],
    priceLabel: 'Request Quote',
    badge: 'Flagship Empolo',
    imageUrl: MEDIA.bathSuite,
    galleryImages: [MEDIA.bathSuite, MEDIA.bathModern, MEDIA.bathHotel],
    featuredInHero: true,
    isFeatured: true,
    inStock: true,
    order: 1,
  },
  {
    name: 'Empolo Venezia Smart One-Piece Rimless WC',
    slug: 'empolo-venezia-one-piece-wc',
    category: 'Empolo Products',
    brand: 'Empolo',
    sku: 'EMP-1P-670',
    tier: 'Luxury',
    originCountry: 'Global Flagship Line',
    warranty: '10-Year Ceramic Warranty',
    dimensions: '670 x 380 x 790 mm',
    finishOptions: ['Gloss White', 'Ivory White'],
    tags: ['One-Piece', 'S-Trap', 'Soft-Close', 'Water-Saving'],
    rating: 4.9,
    shortDescription:
      'Monolithic floor-standing one-piece rimless toilet with dual-flush siphon jet and ergonomic comfort height.',
    description:
      'Designed for contemporary Nigerian homes and boutique hotels, combining seamless one-piece porcelain skirts with powerful low-noise tornado flushing.',
    specifications: [
      { label: 'Dimensions', value: '670 x 380 x 790 mm' },
      { label: 'Rough-In', value: '300mm S-Trap / 180mm P-Trap' },
      { label: 'Flush Mechanism', value: 'R&T / Geberit Dual-Flush Valve' },
      { label: 'Seat Load Rating', value: '150 kg Tested UF Seat' },
    ],
    features: [
      'Easy-clean concealed trapway skirt',
      'Dual-flush 3L/6L water conservation',
      'Stocked in Lagos & Owerri showrooms',
    ],
    priceLabel: 'Request Quote',
    badge: 'Best Seller',
    imageUrl: MEDIA.bathFull,
    galleryImages: [MEDIA.bathFull, MEDIA.bathHotel],
    featuredInHero: false,
    isFeatured: true,
    inStock: true,
    order: 2,
  },
  {
    name: 'Empolo EFB08 Architectural Freestanding Bathtub',
    slug: 'empolo-efb08-freestanding-bathtub',
    category: 'Sanitary Wares',
    brand: 'Empolo',
    sku: 'EMP-EFB08-1700',
    tier: 'Luxury',
    originCountry: 'Global Flagship Line',
    warranty: '7-Year Shell & Finish Warranty',
    dimensions: '1700 x 700 x 600 mm',
    finishOptions: ['Gloss Alpine White', 'Matte Stone White'],
    tags: ['Freestanding', 'Acrylic', 'Deep Soak', 'Overflow'],
    rating: 4.9,
    shortDescription:
      '1700mm deep-soak freestanding bathtub in 5mm reinforced sanitary acrylic with concealed slot overflow and pop-up brass waste.',
    description:
      'Sculpted with dual ergonomic lumbar slopes and multi-layer thermal reinforcement to maintain bathwater warmth while anchoring master bathroom interiors.',
    specifications: [
      { label: 'Dimensions', value: '1700 x 700 x 600 mm' },
      { label: 'Shell Material', value: '5mm Pure Sanitary Acrylic + Fiberglass' },
      { label: 'Water Capacity', value: '285 Liters' },
      { label: 'Drainage', value: 'Copper-Free Pop-Up + Concealed Overflow' },
    ],
    features: [
      'Double-walled thermal heat retention',
      'Stainless steel adjustable leveling frame',
      'Stain & UV yellowing resistant surface',
    ],
    priceLabel: 'Request Quote',
    badge: 'Luxury Suite',
    imageUrl: MEDIA.bathTubLight,
    galleryImages: [MEDIA.bathTubLight, MEDIA.bathTubWhite, MEDIA.bathTubMin],
    featuredInHero: false,
    isFeatured: true,
    inStock: true,
    order: 3,
  },
  {
    name: 'KOHLER Veil Intelligent Skirted Bathroom Suite',
    slug: 'kohler-veil-intelligent-suite',
    category: 'Sanitary Wares',
    brand: 'KOHLER',
    sku: 'KHL-VL-5401',
    tier: 'Luxury',
    originCountry: 'USA / Global',
    warranty: '5-Year Limited Warranty',
    dimensions: '668 x 436 x 536 mm',
    finishOptions: ['White', 'Honed Black'],
    tags: ['Smart Toilet', 'Heated Seat', 'Hands-Free', 'Nightlight'],
    rating: 5.0,
    shortDescription:
      'Intelligent sculpted toilet suite with motion-activated lid, heated ergonomic seat, warm-water bidet cleansing, and UV sanitization.',
    description:
      'A benchmark in intelligent bath engineering, delivering hands-free comfort, personalized cleansing presets, and minimalist architectural curves.',
    specifications: [
      { label: 'Dimensions', value: '668 x 436 x 536 mm' },
      { label: 'Power Supply', value: '220–240V / 50Hz' },
      { label: 'Flush Type', value: 'Dual-Flush 3.0L / 4.8L Siphonic' },
      { label: 'Controls', value: 'Touchscreen Remote + Side Panel' },
    ],
    features: [
      'Automatic open/close lid & auto-flush',
      'Stainless steel UV-sanitized bidet wand',
      'Warm air dryer & built-in deodorizer',
    ],
    priceLabel: 'Request Quote',
    badge: 'Smart Luxury',
    imageUrl: MEDIA.bathModern,
    galleryImages: [MEDIA.bathModern, MEDIA.bathSuite],
    featuredInHero: false,
    isFeatured: true,
    inStock: true,
    order: 4,
  },
  {
    name: 'GROHE Eurosmart M-Size Basin Mixer Tap',
    slug: 'grohe-eurosmart-basin-mixer',
    category: 'Bathroom Accessories',
    brand: 'GROHE',
    sku: 'GRH-23923003',
    tier: 'Flagship',
    originCountry: 'Germany',
    warranty: '5-Year GROHE Warranty',
    dimensions: 'Height 165 mm • Spout Reach 108 mm',
    finishOptions: ['StarLight Chrome', 'Matte Black'],
    tags: ['SilkMove', 'Water Saving', 'Lead-Free', 'Brass'],
    rating: 4.9,
    shortDescription:
      'German-engineered single-lever basin mixer featuring GROHE SilkMove 28mm ceramic cartridge and 5 L/min water-saving aerator.',
    description:
      'Built with isolated lead-free and nickel-free inner waterways, GROHE Long-Life chrome plating, and FastFixation rapid mounting hoses.',
    specifications: [
      { label: 'Cartridge', value: 'GROHE SilkMove 28mm Ceramic' },
      { label: 'Flow Rate', value: 'Max 5.0 L/min at 3 Bar' },
      { label: 'Inner Waterways', value: 'Lead- & Nickel-Free GROHE Zero' },
      { label: 'Waste Set', value: '1 1/4" Pop-Up Waste Included' },
      { label: 'Safety', value: 'Integrated Adjustable Temp Limiter' },
    ],
    features: [
      'Scratch-resistant GROHE Long-Life Chrome',
      'FastFixation single-hole installation',
      'Precise, feather-light lever control',
    ],
    priceLabel: 'Request Quote',
    badge: 'German Precision',
    imageUrl: MEDIA.faucetSink,
    galleryImages: [MEDIA.faucetSink, MEDIA.bathHotel],
    featuredInHero: false,
    isFeatured: true,
    inStock: true,
    order: 5,
  },
  {
    name: 'GROHE Rainshower SmartControl 360 Duo System',
    slug: 'grohe-rainshower-smartcontrol-360',
    category: 'Bathroom Accessories',
    brand: 'GROHE',
    sku: 'GRH-26250000',
    tier: 'Luxury',
    originCountry: 'Germany',
    warranty: '5-Year GROHE Warranty',
    dimensions: 'Head Shower 360 x 220 mm',
    finishOptions: ['StarLight Chrome', 'Moon White / Chrome'],
    tags: ['Thermostatic', 'CoolTouch', 'SmartControl', '38°C SafeStop'],
    rating: 5.0,
    shortDescription:
      'Exposed thermostatic push-and-turn shower system with 360mm Duo rain head, TurboStat cartridge, and 38°C SafeStop protection.',
    description:
      'Push to start or stop, turn to dial exact water volume. GROHE TurboStat reacts in fractions of a second to pressure changes while CoolTouch keeps the bar safe to touch.',
    specifications: [
      { label: 'Head Shower', value: '360 x 220 mm PureRain & TrioMassage' },
      { label: 'Thermostat', value: 'GROHE TurboStat Wax Thermoelement' },
      { label: 'Safety Lock', value: 'SafeStop 38°C + SafeStop Plus 43°C' },
      { label: 'Min Pressure', value: '1.5 Bar Recommended' },
      { label: 'Shelf', value: 'Integrated GROHE EasyReach Tray' },
    ],
    features: [
      'SpeedClean anti-limescale silicone nozzles',
      'TwistStop anti-twist shower hose',
      'Simultaneous overhead & hand shower operation',
    ],
    priceLabel: 'Request Quote',
    badge: 'Architect Choice',
    imageUrl: MEDIA.showerGlass,
    galleryImages: [MEDIA.showerGlass, MEDIA.bathSuite],
    featuredInHero: false,
    isFeatured: true,
    inStock: true,
    order: 6,
  },
  {
    name: 'Anatolia Royal Walnut 90mm Armored Turkey Door',
    slug: 'anatolia-royal-walnut-turkey-door',
    category: 'Turkey Doors',
    brand: 'Anatolia Steel & Wood',
    sku: 'TRK-ANT-901',
    tier: 'Flagship',
    originCountry: 'Turkey',
    warranty: '10-Year Structural & Lock Warranty',
    dimensions: '960 / 1200 x 2100 mm • 90mm Leaf',
    finishOptions: ['Natural Walnut & Matte Black', 'Smoked Oak & Bronze'],
    tags: ['Armored Steel', 'Kale 90mm Cylinder', 'Acoustic Core', 'Anti-Drill'],
    rating: 4.9,
    shortDescription:
      'Imported Turkish armored security entrance door with 90mm dual-steel leaf, rockwool acoustic core, and Kale 256 multi-point lock.',
    description:
      'Directly imported from Turkey for private residences and luxury estates. Features 2mm galvanized steel ribs, decorative exterior wood-laminate panels, and armored escutcheon rosettes.',
    specifications: [
      { label: 'Door Leaf Thickness', value: '90 mm Dual Cold-Rolled Steel Core' },
      { label: 'Lock System', value: 'Kale 256 Multi-Point Central Gearbox' },
      { label: 'Cylinder', value: 'Kale 164 CEC 90mm Anti-Snap / Anti-Drill' },
      { label: 'Hinge Security', value: '4 Fixed Anti-Pry Hinge Dead-Pins' },
      { label: 'Insulation', value: 'High-Density Rockwool Acoustic & Fire Core' },
    ],
    features: [
      'Tamper-proof hardened steel cylinder rosette',
      'Weather-resistant UV external cladding',
      'Available in single & mother-and-son sizes',
    ],
    priceLabel: 'Request Quote',
    badge: 'Imported Turkey',
    imageUrl: MEDIA.turkeyDoor1,
    galleryImages: [MEDIA.turkeyDoor1, MEDIA.turkeyDoor2, MEDIA.turkeyDoor3],
    featuredInHero: true,
    isFeatured: true,
    inStock: true,
    order: 7,
  },
  {
    name: 'Kale Imperial Double-Leaf Villa Security Door',
    slug: 'kale-imperial-double-leaf-door',
    category: 'Turkey Doors',
    brand: 'Kale Kilit',
    sku: 'KAL-IMP-1500',
    tier: 'Estate',
    originCountry: 'Turkey',
    warranty: '10-Year Mechanism Warranty',
    dimensions: '1500 x 2150 mm • 85mm Leaf',
    finishOptions: ['Espresso Teak', 'Charcoal Anthracite'],
    tags: ['Double Leaf', '12-Bolt Lock', 'Villa Entrance', 'Fire Retardant'],
    rating: 4.9,
    shortDescription:
      'Grand double-leaf Turkish armored entrance door with 12-bolt Kale central locking, fixed dead-bolts, and smart digital peephole.',
    description:
      'Engineered for signature mansion foyers and corporate headquarters, delivering monumental curb appeal paired with certified multi-bolt Turkish steel defense.',
    specifications: [
      { label: 'Standard Opening', value: '1500 x 2150 mm Double Leaf' },
      { label: 'Locking Points', value: '12 Hardened MS-58 Brass & Steel Bolts' },
      { label: 'Cylinder Spec', value: '90mm (45/10/45) Copy-Protected Keyway' },
      { label: 'Frame Steel', value: '2.0mm Powder-Coated Electrostatic Frame' },
    ],
    features: [
      'Concealed adjustable 3D heavy hinges',
      'Triple EPDM acoustic & dust perimeter seals',
      'Nationwide Lagos & Owerri dispatch',
    ],
    priceLabel: 'Request Quote',
    badge: 'Villa Grand Entry',
    imageUrl: MEDIA.turkeyDoor3,
    galleryImages: [MEDIA.turkeyDoor3, MEDIA.turkeyDoor2],
    featuredInHero: false,
    isFeatured: false,
    inStock: true,
    order: 8,
  },
  {
    name: 'RAK Ceramics Calacatta Gold 1200x600 Porcelain',
    slug: 'rak-calacatta-gold-1200x600',
    category: 'Tiles',
    brand: 'RAK Ceramics',
    sku: 'RAK-CAL-1206',
    tier: 'Flagship',
    originCountry: 'UAE',
    warranty: '15-Year Structural Porcelain Warranty',
    dimensions: '1200 x 600 x 9 mm',
    finishOptions: ['High-Polished Gloss', 'Silk Matt'],
    tags: ['Rectified', 'BIa Porcelain', 'PEI Class 4', 'ISO 10545'],
    rating: 4.9,
    shortDescription:
      'Laser-rectified 1200x600mm BIa glazed porcelain slabs with ≤0.4% water absorption, ≥1600N breaking strength, and seamless marble veining.',
    description:
      'Manufactured to ISO 10545 standards by RAK Ceramics for expansive living rooms, hotel lobbies, and wet bathroom walls with razor-thin 1.5mm grout joints.',
    specifications: [
      { label: 'Format', value: '1200 x 600 x 9 mm (Rectified Edge)' },
      { label: 'Water Absorption', value: '≤ 0.4% (ISO 10545-3 BIa Group)' },
      { label: 'Breaking Strength', value: '≥ 1600 N (ISO 10545-4)' },
      { label: 'Abrasion Rating', value: 'PEI Class 3 (Gloss) / PEI Class 4 (Matt)' },
      { label: 'Stain & Slip', value: 'ISO Class 4 Stain • R9 / R11 Options' },
    ],
    features: [
      'Frost, moisture, and chemical stain resistant',
      '12 distinct non-repeating marble vein faces',
      'Bulk estate & contractor pallet pricing',
    ],
    priceLabel: 'Request Quote',
    badge: 'ISO Certified',
    imageUrl: MEDIA.marbleTiles1,
    galleryImages: [MEDIA.marbleTiles1, MEDIA.marbleTiles2],
    featuredInHero: true,
    isFeatured: true,
    inStock: true,
    order: 9,
  },
  {
    name: 'Porcelanosa Bottega White Architectural Slab',
    slug: 'porcelanosa-bottega-architectural-slab',
    category: 'Tiles',
    brand: 'Porcelanosa',
    sku: 'PRC-BOT-1200',
    tier: 'Commercial',
    originCountry: 'Spain',
    warranty: '15-Year Commercial Surface Warranty',
    dimensions: '1200 x 1200 x 8.5 mm',
    finishOptions: ['Architectural Matt', 'Antislip Outdoor R11'],
    tags: ['Large Format', 'Commercial', 'R11 Antislip', 'Rectified'],
    rating: 4.8,
    shortDescription:
      'Spanish architectural 1200x1200mm concrete-stone porcelain slab engineered for high-traffic showrooms, offices, and contemporary patios.',
    description:
      'Minimalist stone textures with high modulus of rupture (≥40 N/mm²) designed for seamless indoor-to-outdoor architectural continuity.',
    specifications: [
      { label: 'Dimensions', value: '1200 x 1200 x 8.5 mm' },
      { label: 'Modulus of Rupture', value: '≥ 40 N/mm²' },
      { label: 'Slip Rating', value: 'R10 Indoor / R11 Terrace' },
      { label: 'Application', value: 'Heavy Commercial Floor & Facade Wall' },
    ],
    features: [
      'Zero-porosity easy maintenance',
      'Laser-calibrated rectified edges',
      'Specified by leading Nigerian architects',
    ],
    priceLabel: 'Request Quote',
    badge: 'Spanish Design',
    imageUrl: MEDIA.marbleTiles2,
    galleryImages: [MEDIA.marbleTiles2, MEDIA.marbleTiles1],
    featuredInHero: false,
    isFeatured: false,
    inStock: true,
    order: 10,
  },
  {
    name: 'Deye SUN-10K-SG04LP3 10kW Hybrid Inverter Package',
    slug: 'deye-10kw-hybrid-inverter-system',
    category: 'Solar Power Solutions',
    brand: 'Deye',
    sku: 'DEY-10K-LP',
    tier: 'Flagship',
    originCountry: 'Global Tier-1',
    warranty: '5-Year Standard (10-Yr Extendable)',
    dimensions: '422 x 702 x 281 mm • IP65',
    finishOptions: ['IP65 Outdoor White'],
    tags: ['10kW Hybrid', 'Dual MPPT', 'IP65', 'Wi-Fi Monitoring'],
    rating: 5.0,
    shortDescription:
      '10kW IP65 hybrid solar inverter with 210A max charge/discharge, dual MPPT trackers (up to 13kW PV), and smart Wi-Fi touch display.',
    description:
      'Engineered for Nigerian homes and commercial offices needing seamless grid, generator, and solar integration with 97.6% peak conversion efficiency.',
    specifications: [
      { label: 'Rated Output Power', value: '10,000W (10 kW) Pure Sine Wave' },
      { label: 'Battery Compatibility', value: '48V Low-Voltage (40V – 60V)' },
      { label: 'Max Charge/Discharge', value: 'Up to 210A' },
      { label: 'MPPT Trackers', value: '2 Independent MPPTs • 97.6% Efficiency' },
      { label: 'Enclosure & Comms', value: 'IP65 • Color Touch LCD, CAN, RS485, Wi-Fi' },
    ],
    features: [
      'Automatic generator start/stop & grid export control',
      'Closed-loop BMS sync with Felicity LiFePO4 batteries',
      'Supports parallel scaling up to 16 units',
    ],
    priceLabel: 'Request Quote',
    badge: '24/7 Hybrid Power',
    imageUrl: MEDIA.solarBattery,
    galleryImages: [MEDIA.solarBattery, MEDIA.solarRoof1],
    featuredInHero: true,
    isFeatured: true,
    inStock: true,
    order: 11,
  },
  {
    name: 'JA Solar DeepBlue 3.0 550W Half-Cell PV Array',
    slug: 'ja-solar-deepblue-550w-panel',
    category: 'Solar Power Solutions',
    brand: 'JA Solar',
    sku: 'JAS-550-MR',
    tier: 'Commercial',
    originCountry: 'Global Tier-1',
    warranty: '12-Yr Product / 25-Yr Linear Power',
    dimensions: '2278 x 1134 x 30 mm • 28.6 kg',
    finishOptions: ['Anodized Silver Frame', 'Bifacial Dual-Glass'],
    tags: ['550W PERC', '21.3% Efficiency', 'Half-Cell', 'Tier-1'],
    rating: 4.9,
    shortDescription:
      'Tier-1 550W monocrystalline PERC half-cell solar panel achieving 21.3% module efficiency with superior low-light & heat yield.',
    description:
      'Built for Nigeria’s high-irradiance climate with a low -0.350%/°C temperature coefficient and multi-busbar half-cell shading tolerance.',
    specifications: [
      { label: 'Max Power (Pmax)', value: '550W (21.3% Module Efficiency)' },
      { label: 'Voc / Vmp', value: '49.90V / 41.97V' },
      { label: 'Isc / Imp', value: '14.00A / 13.10A' },
      { label: 'Dimensions & Weight', value: '2278 x 1134 x 30 mm • 28.6 kg' },
      { label: 'Temp Coefficient', value: '-0.350% / °C' },
    ],
    features: [
      'Lower hot-spot risk & micro-crack resistance',
      '25-to-30 year linear performance warranty',
      'Available in single units or 12-panel estate bundles',
    ],
    priceLabel: 'Request Quote',
    badge: 'Tier-1 PV Module',
    imageUrl: MEDIA.solarRoof1,
    galleryImages: [MEDIA.solarRoof1, MEDIA.solarRoof2, MEDIA.solarHome],
    featuredInHero: false,
    isFeatured: false,
    inStock: true,
    order: 12,
  },
  {
    name: 'Felicity LPBF48300 15kWh LiFePO4 Battery Bank',
    slug: 'felicity-15kwh-lifepo4-battery',
    category: 'Solar Power Solutions',
    brand: 'Felicity Solar',
    sku: 'FEL-LPBF48300',
    tier: 'Flagship',
    originCountry: 'Global OEM',
    warranty: '5-Year Battery Warranty',
    dimensions: 'Floor-Standing Powerwall • 51.2V 300Ah',
    finishOptions: ['Matte White & Graphite'],
    tags: ['15kWh LiFePO4', '6000+ Cycles', '95% DOD', 'CAN/RS485'],
    rating: 4.9,
    shortDescription:
      '15kWh (51.2V 300Ah) Lithium Iron Phosphate battery bank delivering ≥6,000 cycles, 95% DoD, and native Deye BMS communication.',
    description:
      'A high-capacity, maintenance-free energy vault engineered to power air conditioners, water pumps, and full household loads overnight.',
    specifications: [
      { label: 'Nominal Energy', value: '15 kWh (51.2V • 300Ah)' },
      { label: 'Cell Chemistry', value: 'Automotive-Grade LiFePO4' },
      { label: 'Cycle Life', value: '≥ 6,000 Cycles at 80% DOD' },
      { label: 'Usable DOD', value: 'Up to 95% Depth of Discharge' },
      { label: 'BMS & Scaling', value: 'CAN/RS485 • Parallel up to 6 Units' },
    ],
    features: [
      'Integrated smart LCD & multi-layer BMS protection',
      'Direct CAN-bus plug-and-play with Deye inverters',
      'Tubular deep-cycle options also stocked',
    ],
    priceLabel: 'Request Quote',
    badge: '6,000+ Cycles',
    imageUrl: MEDIA.solarRoof2,
    galleryImages: [MEDIA.solarRoof2, MEDIA.solarBattery],
    featuredInHero: false,
    isFeatured: true,
    inStock: true,
    order: 13,
  },
  {
    name: 'The Burgundy Court — 4-Bedroom Smart Solar Duplex',
    slug: 'the-burgundy-court-residences',
    category: 'Real Estate Development',
    brand: 'JP Rocks Properties',
    sku: 'DEV-LKK-01',
    tier: 'Estate',
    originCountry: 'Nigeria',
    warranty: 'Structural Integrity & Verified Title',
    dimensions: '4-Bed En-Suite + BQ • 380 sqm Floor Area',
    finishOptions: ['Turnkey Luxury Finish', 'Custom Interior Spec'],
    tags: ['4-Bed Duplex', 'Solar Ready', 'Empolo & GROHE', 'Turkey Doors'],
    rating: 5.0,
    shortDescription:
      'Turnkey 4-bedroom contemporary residences outfitted with Empolo sanitary wares, GROHE mixers, Turkish armored doors, and hybrid solar.',
    description:
      'Flagship JP Rocks Real Estate development combining structural engineering, contemporary Nigerian architectural living, and zero-compromise finishing from foundation to finish.',
    specifications: [
      { label: 'Configuration', value: '4 En-Suite Bedrooms + Boys Quarters' },
      { label: 'Energy System', value: 'Pre-Installed 10kW Hybrid Solar + 15kWh LFP' },
      { label: 'Interior Finishes', value: 'Empolo, GROHE, RAK Porcelain & Turkey Doors' },
      { label: 'Title & Security', value: 'Governor’s Consent • 24/7 Estate Access' },
    ],
    features: [
      'Flood-resilient engineered drainage & paved roads',
      'Flexible milestone investment payment plans',
      'Managed by JP Rocks development team',
    ],
    priceLabel: 'Investment Inquiry',
    badge: 'Real Estate',
    imageUrl: MEDIA.luxuryVilla,
    galleryImages: [MEDIA.luxuryVilla, MEDIA.bathSuite, MEDIA.marbleTiles1],
    featuredInHero: true,
    isFeatured: true,
    inStock: true,
    order: 14,
  },
];

const REAL_PARTNERS = [
  {
    name: 'Empolo Sanitary Ware',
    category: 'Luxury Bathroom & Sanitary Solutions',
    country: 'Global Flagship Partner',
    headquarters: 'Foshan / Global Design Studio',
    partnershipTier: 'Flagship Authorized Partner',
    partnerSince: '2016',
    description:
      'JP Rocks International’s distinguished flagship sanitary ware partner supplying rimless tornado water closets, smart toilets, sculptural bathtubs, and contemporary bathroom suites directly to our Lagos and Owerri showrooms.',
    highlights: [
      'Direct showroom stocking of Positano, Venezia & EFB08 series',
      '10-year manufacturer ceramic glaze warranty backing',
      'Priority bulk allocation for Nigerian estate developers & hotels',
    ],
    productLines: ['Empolo Products', 'Sanitary Wares'],
    logoUrl: '/assets/logos/empolo.svg',
    websiteUrl: 'https://empolo.com',
    isFeatured: true,
    isActive: true,
    order: 1,
  },
  {
    name: 'GROHE',
    category: 'German Brassware, Mixers & Rainshowers',
    country: 'Germany',
    headquarters: 'Düsseldorf, Germany',
    partnershipTier: 'Premium Specification Partner',
    partnerSince: '2017',
    description:
      'World-renowned German manufacturer of SilkMove basin mixers, TurboStat thermostatic SmartControl showers, and lead-free architectural bathroom fittings.',
    highlights: [
      'Genuine SilkMove & TurboStat certified bathroom accessories',
      'Architectural specification support for luxury villas & hospitality',
      'Full spare-cartridge & after-sales warranty support',
    ],
    productLines: ['Bathroom Accessories', 'Sanitary Wares'],
    logoUrl: '/assets/logos/grohe.svg',
    websiteUrl: 'https://grohe.com',
    isFeatured: true,
    isActive: true,
    order: 2,
  },
  {
    name: 'KOHLER',
    category: 'Intelligent Bath & Architectural Suites',
    country: 'United States',
    headquarters: 'Kohler, Wisconsin, USA',
    partnershipTier: 'Luxury Project Partner',
    partnerSince: '2018',
    description:
      'Global leader in bold kitchen and bath design supplying intelligent Veil toilet suites, designer basins, and timeless statement fixtures.',
    highlights: [
      'Curated luxury suites for executive residences and penthouses',
      'Technical MEP rough-in consultation for contractors',
      'Authentic factory-sourced SKU verification',
    ],
    productLines: ['Sanitary Wares', 'Bathroom Accessories'],
    logoUrl: '/assets/logos/kohler.svg',
    websiteUrl: 'https://kohler.com',
    isFeatured: true,
    isActive: true,
    order: 3,
  },
  {
    name: 'Anatolia Armored Door Works',
    category: 'Imported Turkish Security Doors',
    country: 'Turkey',
    headquarters: 'Kayseri & Istanbul, Turkey',
    partnershipTier: 'Direct Import Partner',
    partnerSince: '2016',
    description:
      'Direct Turkish manufacturing partnership producing 90mm steel-core residential entrance doors, double-leaf villa doors, and fire-retardant acoustic entryways.',
    highlights: [
      'Custom width/height sizing & bespoke walnut/oak finishes',
      'High-density rockwool acoustic & thermal core insulation',
      'Fast container dispatch to Lagos, Owerri & Port Harcourt',
    ],
    productLines: ['Turkey Doors'],
    logoUrl: '/assets/logos/anatolia-doors.svg',
    websiteUrl: '',
    isFeatured: true,
    isActive: true,
    order: 4,
  },
  {
    name: 'Kale Kilit',
    category: 'Multi-Point Security & Cylinder Systems',
    country: 'Turkey',
    headquarters: 'Istanbul, Turkey',
    partnershipTier: 'Security Hardware Alliance',
    partnerSince: '2016',
    description:
      'Turkey’s iconic lock engineering brand equipping JP Rocks armored doors with 256/257 multi-point central gearboxes and 90mm anti-snap 164-series cylinders.',
    highlights: [
      'Anti-drill hardened steel pins & tamper-proof rosettes',
      'Copy-protected dimple keyways for home & estate security',
      'Genuine replacement cylinders stocked locally',
    ],
    productLines: ['Turkey Doors'],
    logoUrl: '/assets/logos/kale-kilit.svg',
    websiteUrl: 'https://kalekilit.com.tr',
    isFeatured: true,
    isActive: true,
    order: 5,
  },
  {
    name: 'RAK Ceramics',
    category: 'Rectified Porcelain & Architectural Tiles',
    country: 'United Arab Emirates',
    headquarters: 'Ras Al Khaimah, UAE',
    partnershipTier: 'Authorized Bulk Supply Partner',
    partnerSince: '2017',
    description:
      'One of the world’s largest ceramics brands supplying ISO 10545 certified BIa glazed porcelain slabs, Calacatta marble tiles, and PEI Class 4 commercial surfaces.',
    highlights: [
      'Direct mill sourcing for residential & estate tile packages',
      '<0.4% water absorption porcelain for wet & high-traffic zones',
      'Consistent batch shading for large multi-unit builds',
    ],
    productLines: ['Tiles'],
    logoUrl: '/assets/logos/rak-ceramics.svg',
    websiteUrl: 'https://rakceramics.com',
    isFeatured: true,
    isActive: true,
    order: 6,
  },
  {
    name: 'Porcelanosa Grupo',
    category: 'Spanish Surfaces & Contemporary Tiles',
    country: 'Spain',
    headquarters: 'Villarreal, Spain',
    partnershipTier: 'Architectural Design Partner',
    partnerSince: '2019',
    description:
      'Premier Spanish architectural tile and surface group providing 1200x1200mm large-format slabs and R11 slip-resistant terrace finishes.',
    highlights: [
      'Architect & interior designer sample library in Lagos showroom',
      'Large-format facade & seamless living floor collections',
      'High modulus of rupture commercial-grade porcelain',
    ],
    productLines: ['Tiles'],
    logoUrl: '/assets/logos/porcelanosa.svg',
    websiteUrl: 'https://porcelanosa.com',
    isFeatured: true,
    isActive: true,
    order: 7,
  },
  {
    name: 'Deye, JA Solar & Felicity Energy Alliance',
    category: 'Hybrid Inverters, Tier-1 PV & LiFePO4 Storage',
    country: 'Global Clean Energy OEMs',
    headquarters: 'Ningbo • Beijing • Guangzhou',
    partnershipTier: 'Tier-1 Clean Energy OEM Alliance',
    partnerSince: '2020',
    description:
      'Integrated clean energy partnership uniting Deye IP65 hybrid inverters, JA Solar 550W DeepBlue 3.0 panels, and Felicity 15kWh 6,000-cycle LiFePO4 battery banks.',
    highlights: [
      'Factory-matched CAN/RS485 closed-loop BMS compatibility',
      '5-to-25 year manufacturer performance warranties',
      'Turnkey sizing & installation across Nigeria',
    ],
    productLines: ['Solar Power Solutions'],
    logoUrl: '/assets/logos/deye.svg',
    websiteUrl: 'https://deyeinverter.com',
    isFeatured: true,
    isActive: true,
    order: 8,
  },
];

const REAL_GALLERY = [
  {
    title: 'Lagos Flagship Bathroom & Empolo Suite',
    category: 'Lagos Showroom',
    location: 'Lagos Corporate Head Office',
    caption: 'Curated Empolo rimless WCs, illuminated vanity displays, and GROHE thermostatic mixers.',
    mediaType: 'image',
    imageUrl: MEDIA.bathSuite,
    isFeatured: true,
    order: 1,
  },
  {
    title: 'Freestanding Soaking Tub Exhibition',
    category: 'Sanitary & Empolo',
    location: 'Owerri & Lagos Showrooms',
    caption: 'Empolo EFB08 architectural bathtub installation under natural architectural daylight.',
    mediaType: 'image',
    imageUrl: MEDIA.bathTubLight,
    isFeatured: true,
    order: 2,
  },
  {
    title: 'Turkish Walnut Armored Door Showcase',
    category: 'Turkey Doors',
    location: 'Lagos Showroom',
    caption: 'Heavy-duty 90mm imported Turkish security doors equipped with Kale multi-point lock systems.',
    mediaType: 'image',
    imageUrl: MEDIA.turkeyDoor1,
    isFeatured: true,
    order: 3,
  },
  {
    title: 'RAK Calacatta Porcelain Room Staging',
    category: 'Tiles & Finishes',
    location: 'Owerri Regional Branch',
    caption: 'Large-format 1200x600mm rectified marble porcelain staged for architects and developers.',
    mediaType: 'image',
    imageUrl: MEDIA.marbleTiles1,
    isFeatured: true,
    order: 4,
  },
  {
    title: '10kW Hybrid Solar & 15kWh Lithium Installation',
    category: 'Solar Installations',
    location: 'Lekki, Lagos',
    caption: 'Deye hybrid inverter + JA Solar 550W rooftop array + Felicity LiFePO4 battery wall.',
    mediaType: 'image',
    imageUrl: MEDIA.solarBattery,
    isFeatured: true,
    order: 5,
  },
  {
    title: 'The Burgundy Court Contemporary Residence',
    category: 'Real Estate Projects',
    location: 'Lagos & Owerri Corridor',
    caption: 'Turnkey 4-bedroom residential development finished from foundation to luxury interior details.',
    mediaType: 'image',
    imageUrl: MEDIA.luxuryVilla,
    isFeatured: true,
    order: 6,
  },
];

async function seedIfEmpty() {
  // 1. Seed default Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@jprocks.com').toLowerCase().trim();
  const existingAdmin = await AdminUser.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@JPRocks2026', 10);
    await AdminUser.create({
      name: 'JP Rocks CMS Administrator',
      email: adminEmail,
      passwordHash,
      role: 'superadmin',
    });
    console.log(`[Seed] Default admin created (${adminEmail})`);
  }

  // 2. Seed or Non-Destructively Upgrade SiteContent singleton
  const existingSite = await SiteContent.findOne({ key: 'main' });
  if (!existingSite) {
    await SiteContent.create({
      key: 'main',
      brand: {
        companyName: 'JP Rocks International',
        shortName: 'JP ROCKS',
        tagline: 'Premium Building Finishes • Solar Power Solutions • Real Estate Development',
        foundedYear: 2014,
        logoUrl: '',
        primaryColor: '#721C24',
        secondaryColor: '#FFFFFF',
        accentColor: '#C59B48',
      },
      contact: {
        email: 'info@jprocksinternational.com',
        salesEmail: 'sales@jprocksinternational.com',
        phonePrimary: '+234 800 577 6257',
        phoneSecondary: '+234 803 412 8890',
        whatsapp: '+2348005776257',
        workingHours: 'Monday – Saturday: 8:00 AM – 6:00 PM',
        locations: [
          {
            city: 'Lagos',
            title: 'Corporate Head Office & Flagship Showroom',
            address:
              'Plot 14, Lekki-Epe Expressway Architectural Plaza, Victoria Island / Lekki Corridor, Lagos, Nigeria',
            phone: '+234 800 577 6257',
            email: 'lagos@jprocksinternational.com',
            mapUrl: 'https://maps.google.com/?q=Lagos+Nigeria',
            isHeadOffice: true,
          },
          {
            city: 'Owerri',
            title: 'Regional Branch & Experience Showroom',
            address: 'KM 4, Port Harcourt Road, New Owerri Commercial District, Owerri, Imo State, Nigeria',
            phone: '+234 803 412 8890',
            email: 'owerri@jprocksinternational.com',
            mapUrl: 'https://maps.google.com/?q=Owerri+Nigeria',
            isHeadOffice: false,
          },
          {
            city: 'Port Harcourt',
            title: 'Port Harcourt Operational & Logistics Hub',
            address: 'GRA Phase II Distribution & Project Desk, Port Harcourt, Rivers State, Nigeria',
            phone: '+234 809 711 4500',
            email: 'portharcourt@jprocksinternational.com',
            mapUrl: 'https://maps.google.com/?q=Port+Harcourt+Nigeria',
            isHeadOffice: false,
          },
        ],
      },
      socials: {
        facebook: 'https://facebook.com/jprocksinternational',
        instagram: 'https://instagram.com/jprocksinternational',
        linkedin: 'https://linkedin.com/company/jp-rocks-international',
        twitter: 'https://x.com/jprocksintl',
        youtube: 'https://youtube.com/@jprocksinternational',
      },
      heroSettings: {
        autoplayIntervalMs: 5500,
        eyebrow: 'Founded 2014 • Lagos • Owerri • Port Harcourt',
      },
      heroSlides: REAL_HERO_SLIDES,
      stats: [
        { label: 'Year Founded', value: '2014', suffix: '' },
        { label: 'Core Business Sectors', value: '3', suffix: '' },
        { label: 'Strategic Nigerian Hubs', value: '3', suffix: '' },
        { label: 'Projects & Clients Served', value: '2500', suffix: '+' },
      ],
      brandMarquee: BRAND_MARQUEE_DEFAULT,
      mediaShowcase: MEDIA_SHOWCASE_DEFAULT,
      about: {
        headline: 'A Decade of Refined Living & Modern Infrastructure',
        intro:
          'Founded in 2014, JP Rocks International is a dynamic Nigerian enterprise specializing in premium building and bathroom finishing materials, solar power solutions, and real estate development. Operating from our corporate head office in Lagos, our regional branch in Owerri, and our operational hub in Port Harcourt, we serve homeowners, contractors, developers, architects, and interior designers across Nigeria.\n\nWith over a decade of industry experience, we have evolved into a trusted one-stop destination for refined living and modern infrastructure—combining a comprehensive catalog of sanitary wares, bathroom accessories, imported Turkey doors, and tiles with clean solar energy systems and thoughtfully executed real estate developments.',
        storyTitle: 'Our Story',
        storyParagraphs: [
          'Since opening our doors in 2014, JP Rocks International has grown steadily from a focused trading outfit into a multi-sector brand recognized for quality, dependability, and fair dealing. Guided by the strategic vision of our Managing Director and Chief Executive Officer, High Chief Declan Oguine, our journey has been defined by listening closely to the evolving needs of Nigeria’s building and property market.',
          'What began with supplying durable sanitary wares and interior finishing materials expanded organically into strategic partnerships with global manufacturers—including our flagship Empolo range and precision-crafted Turkey doors—and the establishment of fully stocked showrooms in Lagos and Owerri.',
          'Recognizing that modern property owners need more than fine finishes, we broadened our scope into solar power sales to deliver uninterrupted clean energy, and real estate development to build residential and commercial spaces that reflect our exacting standards from foundation to finish.',
        ],
        leadershipSummary:
          'High Chief Declan Oguine leads JP Rocks International with an unwavering commitment to vision, integrity, and commercial excellence. Under his stewardship, the company has been built on a clear conviction: that uncompromising quality, transparent dealings, and lasting relationships are the true pillars of an enduring enterprise. He works alongside a dedicated management team overseeing Procurement & Warehouse, Showroom & Operations, and Sales & Product Development—ensuring seamless execution across our supply chain, retail showrooms, energy solutions, and property projects.',
        mdQuoteTitle: 'Message from the MD/CEO',
        mdQuote:
          'At JP Rocks International, our vision has always been bigger than products and transactions—we are in the business of helping people build, power, and own spaces they are truly proud of. Whether we are supplying refined sanitary wares, tiles, and doors for a signature project, delivering dependable solar energy systems that keep homes and businesses running without interruption, or developing quality real estate built to stand the test of time, our standard remains the same: excellence without compromise. Every material we supply, every solar system we deploy, and every property we develop carries our personal promise of quality, honesty, and reliable service. We do not just deliver projects—we build trust that outlasts every transaction. Build with us.',
        mdQuoteAuthor: 'High Chief Declan Oguine',
        mdQuoteRole: 'Managing Director & Chief Executive Officer',
        mdImageUrl: '/assets/images/staff-declan.svg',
        showroomMediaUrl: MEDIA.bathSuite,
        showroomMediaType: 'image',
      },
      missionVisionValues: {
        missionTitle: 'Mission',
        missionText:
          'To deliver superior building finishes, reliable solar power solutions, and enduring real estate developments at fair prices—backed by responsive, trustworthy service from consultation to completion.',
        visionTitle: 'Vision',
        visionText:
          'To be a benchmark brand in building finishes, clean energy solutions, and real estate development across Nigeria and West Africa.',
        coreValues: [
          {
            title: 'Quality',
            description:
              'We curate and build with materials engineered for durability, safety, and timeless appeal.',
            icon: 'award',
          },
          {
            title: 'Integrity',
            description:
              'We uphold honest pricing, genuine product specifications, and straightforward business dealings.',
            icon: 'shield',
          },
          {
            title: 'Customer-First Service',
            description:
              'From showroom guidance and technical product selection to prompt nationwide delivery, our clients’ satisfaction drives every decision.',
            icon: 'heart',
          },
          {
            title: 'Continuous Growth',
            description:
              'We constantly refine our product lines, technical expertise, and operational systems to stay ahead of market needs.',
            icon: 'trending',
          },
        ],
      },
      offerings: [
        {
          number: '01',
          title: 'Building & Bathroom Finishes',
          summary:
            'Authentic global finishing materials curated for architectural elegance and long-term performance.',
          imageUrl: MEDIA.bathSuite,
          items: [
            {
              name: 'Sanitary Wares',
              description:
                'Modern water closets, wash basins, bathtubs, jacuzzi units, and complete contemporary bathroom suites.',
            },
            {
              name: 'Empolo Products',
              description:
                'The distinguished Empolo range of luxury bathroom fixtures and sanitary solutions, available directly in our showrooms.',
            },
            {
              name: 'Bathroom Accessories',
              description:
                'Durable fittings, mixers, shower systems, and finishing accessories engineered to complete every bathroom space.',
            },
            {
              name: 'Turkey Doors',
              description:
                'Elegant, high-security, and precision-crafted doors imported from Turkey for private residences, corporate offices, and estates.',
            },
            {
              name: 'Tiles',
              description:
                'Floor and wall tiles across a wide spectrum of textures, dimensions, and contemporary finishes for residential and commercial interiors.',
            },
          ],
        },
        {
          number: '02',
          title: 'Solar Power Solutions',
          summary:
            'Clean, reliable energy infrastructure engineered for uninterrupted residential and commercial operation.',
          imageUrl: MEDIA.solarBattery,
          items: [
            {
              name: 'Solar Power Sales & Systems',
              description:
                'High-efficiency solar panels, inverters, lithium and tubular battery banks, and complete residential and commercial solar power packages designed for reliable, cost-effective energy independence.',
            },
          ],
        },
        {
          number: '03',
          title: 'Real Estate Development',
          summary:
            'Structurally sound properties crafted with our signature finishing and energy standards from foundation to finish.',
          imageUrl: MEDIA.luxuryVilla,
          items: [
            {
              name: 'Property Development & Investment',
              description:
                'Thoughtfully designed, structurally sound residential and commercial developments built to modern standards—delivering lasting comfort for homeowners and strong value appreciation for investors.',
            },
          ],
        },
      ],
      whoWeServe: [
        {
          title: 'Homeowners',
          description: 'Building new residences or upgrading existing spaces with lasting luxury.',
          icon: 'home',
        },
        {
          title: 'Building Contractors & Civil Engineers',
          description: 'Executing residential, commercial, and institutional projects on schedule.',
          icon: 'hardhat',
        },
        {
          title: 'Real Estate Developers & Estate Builders',
          description: 'Sourcing bulk finishing materials and integrated solar energy solutions.',
          icon: 'building',
        },
        {
          title: 'Architects & Interior Designers',
          description: 'Seeking reliable specification partners and contemporary aesthetics.',
          icon: 'compass',
        },
        {
          title: 'Retailers, Merchants & Project Buyers',
          description: 'Partnering across Nigeria for consistent stock and wholesale reliability.',
          icon: 'truck',
        },
      ],
      whyChooseUs: [
        {
          title: 'Over a Decade of Proven Track Record',
          description: 'Trusted by thousands of clients and industry professionals since 2014.',
          icon: 'clock',
        },
        {
          title: 'Integrated Multi-Sector Advantage',
          description:
            'A single reliable partner to finish your interiors, power your property with solar energy, and deliver quality real estate.',
          icon: 'layers',
        },
        {
          title: 'Dual-City Showroom Presence',
          description:
            'Strategically located hubs in Lagos and Owerri (plus Port Harcourt logistics) for direct product inspection, expert consultation, and fast dispatch.',
          icon: 'map',
        },
        {
          title: 'Direct Global Sourcing',
          description:
            'Authentic, high-grade products—including Empolo fixtures, genuine Turkey doors, and certified solar components—at competitive value.',
          icon: 'globe',
        },
        {
          title: 'Structured Operations & Logistics',
          description:
            'Backed by experienced leadership, dedicated operational departments, reliable nationwide delivery, and dependable after-sales support.',
          icon: 'check',
        },
      ],
      pageBanners: {
        about: {
          title: 'About JP Rocks International',
          subtitle:
            'Over a decade of excellence in building finishes, clean solar energy, and real estate development across Nigeria.',
        },
        products: {
          title: 'Our Product Catalog',
          subtitle:
            'Real top-brand sanitary wares, GROHE & KOHLER fixtures, Turkish armored doors, RAK & Porcelanosa tiles, solar systems, and properties.',
        },
        partners: {
          title: 'Our Global & Strategic Partners',
          subtitle:
            'Direct manufacturer alliances guaranteeing authenticity, specification integrity, and competitive value.',
        },
        gallery: {
          title: 'Showroom & Project Gallery',
          subtitle:
            'Step inside our Lagos and Owerri showrooms, product installations, solar deployments, and real estate builds.',
        },
        staff: {
          title: 'Executive Leadership & Team',
          subtitle:
            'Meet the visionary leadership and operational executives steering JP Rocks International.',
        },
        contact: {
          title: 'Contact & Showrooms',
          subtitle:
            'Visit our Lagos Head Office, Owerri Regional Branch, or connect with our sales & project specialists.',
        },
      },
      footer: {
        summaryText:
          'Founded in 2014, JP Rocks International is your trusted Nigerian partner for premium building & bathroom finishes, solar power systems, and enduring real estate development.',
        copyrightText: '© 2026 JP Rocks International. All rights reserved.',
      },
    });
    console.log('[Seed] SiteContent initialized');
  } else {
    // Non-destructive v2 upgrade for existing databases missing brandMarquee / mediaShowcase / real photos
    const sitePatch = {};
    if (!existingSite.brandMarquee?.topRowBrands?.length) {
      sitePatch.brandMarquee = BRAND_MARQUEE_DEFAULT;
    }
    if (!existingSite.mediaShowcase?.reels?.length) {
      sitePatch.mediaShowcase = MEDIA_SHOWCASE_DEFAULT;
    }
    const usesOldSvgSlides = (existingSite.heroSlides || []).some((s) =>
      String(s.imageUrl || '').startsWith('/assets/images/hero-')
    );
    if (usesOldSvgSlides) {
      sitePatch.heroSlides = REAL_HERO_SLIDES;
    }
    if (
      !existingSite.about?.showroomMediaUrl ||
      String(existingSite.about.showroomMediaUrl).startsWith('/assets/images/showroom-')
    ) {
      sitePatch['about.showroomMediaUrl'] = MEDIA.bathSuite;
    }
    if ((existingSite.offerings || []).some((o) => String(o.imageUrl || '').endsWith('.svg'))) {
      const updatedOff = existingSite.offerings.map((o, idx) => ({
        ...o.toObject(),
        imageUrl: [MEDIA.bathSuite, MEDIA.solarBattery, MEDIA.luxuryVilla][idx] || MEDIA.bathSuite,
      }));
      sitePatch.offerings = updatedOff;
    }
    if (Object.keys(sitePatch).length > 0) {
      await SiteContent.updateOne({ _id: existingSite._id }, { $set: sitePatch });
      console.log('[Seed] Upgraded SiteContent with brandMarquee, mediaShowcase & real imagery');
    }
  }

  // 3. Seed or Upgrade Products
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(REAL_PRODUCTS);
    console.log(`[Seed] ${REAL_PRODUCTS.length} real brand products created`);
  } else {
    const hasLegacySvgProducts = await Product.exists({
      imageUrl: { $regex: '^/assets/images/.*\\.svg$' },
    });
    if (hasLegacySvgProducts || productCount < 10) {
      for (const prod of REAL_PRODUCTS) {
        await Product.findOneAndUpdate(
          { slug: prod.slug },
          { $set: prod },
          { upsert: true, new: true }
        );
      }
      // Remove old v1 placeholder slugs that were replaced by full brand SKUs
      await Product.deleteMany({
        slug: {
          $in: [
            'empolo-venezia-smart-wc',
            'empolo-aurelia-freestanding-bathtub',
            'imperial-thermostatic-rain-shower',
            'istanbul-armored-turkey-door',
            'calacatta-royale-porcelain-tiles',
            '10kva-hybrid-solar-lithium-package',
          ],
        },
      });
      console.log('[Seed] Upgraded product catalog with 14 real top-brand products & specs');
    }
  }

  // 4. Seed Staff Profiles (All 3 exact executive profiles from prompt)
  if ((await Staff.countDocuments()) === 0) {
    await Staff.insertMany([
      {
        name: 'High Chief Declan Oguine',
        role: 'Managing Director & Chief Executive Officer',
        department: 'Executive Leadership',
        badge: 'MD / CEO',
        imageUrl: '/assets/images/staff-declan.svg',
        shortBio:
          'Visionary founder and chief executive steering JP Rocks International across luxury building finishes, solar energy solutions, and real estate development.',
        fullBio: [
          'High Chief Declan Oguine is the Managing Director and Chief Executive Officer of JP Rocks International, a fast-growing, diversified enterprise operating across three core pillars: premium building finishes (sanitary wares, tiles, and doors), solar energy solutions, and real estate development.',
          'With strategic operational hubs in Lagos, Port Harcourt, and Owerri, he has built JP Rocks into a trusted multi-sector brand anchored on a clear and enduring conviction: that uncompromising quality, fair dealing, and lasting relationships are the true foundations of sustainable enterprise.',
          'Driven by a keen understanding of modern infrastructure, energy security, and contemporary living, High Chief Oguine led the strategic expansion of JP Rocks International from luxury interior and exterior finishes into renewable solar energy and property development. Under his hands-on stewardship, the company serves as an end-to-end partner for homeowners, architects, engineers, builders, and corporate investors.',
        ],
        education: 'Executive Leadership & Multi-Sector Enterprise Stewardship',
        experienceHighlights: [
          'Founded JP Rocks International in 2014 and scaled operations across Lagos, Owerri, and Port Harcourt',
          'Established strategic global manufacturer partnerships including flagship Empolo sanitary wares and Turkish door lines',
          'Led diversification into clean solar energy systems and residential/commercial real estate development',
        ],
        coreCompetencies: [
          'Strategic Vision & Enterprise Growth',
          'Global Manufacturer Partnerships',
          'Real Estate & Infrastructure Development',
          'Clean Energy Expansion',
          'Corporate Governance & Integrity',
          'Client & Stakeholder Trust',
        ],
        keyResponsibilities: [
          'Setting long-term corporate strategy across Building Finishes, Solar Power, and Real Estate divisions',
          'Directing executive management across Procurement & Warehouse, Showroom Operations, and Sales & Product Development',
          'Championing uncompromising quality assurance and transparent pricing standards',
        ],
        leadershipApproach:
          'Combines sharp commercial foresight with hands-on operational oversight and an unwavering commitment to customer satisfaction.',
        leadershipPhilosophy:
          'Uncompromising quality, fair dealing, and lasting relationships are the true foundations of sustainable enterprise.',
        socials: {
          linkedin: 'https://linkedin.com',
          twitter: 'https://x.com',
          instagram: 'https://instagram.com',
          email: 'md@jprocksinternational.com',
          phone: '+234 800 577 6257',
        },
        isExecutive: true,
        isActive: true,
        order: 1,
      },
      {
        name: 'Adeniyi Taiye John',
        role: 'General Manager – Sales & Product Development',
        department: 'Sales, Commercial Growth & Product Development',
        badge: 'GM Sales & Product',
        imageUrl: '/assets/images/staff-adeniyi.svg',
        shortBio:
          'Seasoned business executive with over 10 years of experience driving sales strategy, product development, market expansion, and commercial growth.',
        fullBio: [
          'Adeniyi Taiye John is a business executive with over 10 years of experience in sales management, product development, business development, financial services, FMCG, and commercial operations.',
          'He currently serves as the General Manager, Sales & Product Development at JP Rocks International Logistics and Sanitary, where he leads sales strategy, product development, market expansion, distribution, and commercial growth across the company’s business operations.',
          'Reporting directly to the Managing Director, High Chief Declan Oguine, he is responsible for driving sales performance, developing products, expanding market presence, strengthening distribution networks, and building strategic business relationships across sanitary wares, building materials, logistics, and other business segments.',
          'His previous experience with AVN Global Resources, Polaris Bank, Glaze Credit Limited, BTN Limited, Stanbic IBTC Bank, and PZ Company has strengthened his expertise in sales, product management, customer relationship management, business strategy, and commercial execution.',
        ],
        education: '10+ Years Multi-Industry Commercial & Banking Experience',
        experienceHighlights: [
          'AVN Global Resources',
          'Polaris Bank & Stanbic IBTC Bank',
          'Glaze Credit Limited & BTN Limited',
          'PZ Company (FMCG Commercial Operations)',
        ],
        coreCompetencies: [
          'Sales & Business Growth',
          'Product Development & Management',
          'Market Expansion & Distribution',
          'Strategic Business Development',
          'Commercial Operations',
          'Customer & Key Account Management',
          'Market Intelligence',
          'Team Leadership',
        ],
        keyResponsibilities: [
          'Leading national sales strategy and revenue execution across Lagos, Owerri, and Port Harcourt',
          'Curating new product lines and market-fit finishes for developers, architects, and retail partners',
          'Expanding distributor and merchant networks across Nigeria',
        ],
        leadershipApproach:
          'Committed to driving business growth through strategic planning, effective team leadership, accountability, customer satisfaction, market innovation, and operational excellence.',
        leadershipPhilosophy:
          'Driving sustainable growth through strategic leadership, market expansion, innovation and value-driven partnerships.',
        socials: {
          linkedin: 'https://linkedin.com',
          twitter: 'https://x.com',
          instagram: 'https://instagram.com',
          email: 'sales@jprocksinternational.com',
          phone: '+234 800 577 6257',
        },
        isExecutive: true,
        isActive: true,
        order: 2,
      },
      {
        name: 'Chigbo Chiemezie Alexander',
        role: 'General Manager – Procurement & Warehouse',
        department: 'Procurement, Supply Chain & Warehouse Operations',
        badge: 'GM Procurement',
        imageUrl: '/assets/images/staff-chigbo.svg',
        shortBio:
          'Analytical supply chain leader overseeing global procurement, supplier negotiations, importation logistics, inventory control, and warehouse operations.',
        fullBio: [
          'Chigbo Chiemezie Alexander is the General Manager, Procurement & Warehouse at JP Rocks International, where he oversees procurement, sourcing, supplier management, logistics, inventory, and warehouse operations across Lagos and Owerri, Nigeria.',
          'Reporting directly to the Managing Director, High Chief Declan Oguine, he ensures the timely sourcing, quality control, storage, and distribution of products across the company’s business operations, including sanitary wares, bathroom accessories, tiles, Turkey doors, solar solutions, and other business lines.',
          'A graduate of Nnamdi Azikiwe University with a Bachelor of Medical Laboratory Science (B.MLS), he brings an analytical and detail-oriented approach to procurement planning, cost management, operational efficiency, and team leadership.',
        ],
        education: 'Bachelor of Medical Laboratory Science (B.MLS) — Nnamdi Azikiwe University',
        experienceHighlights: [
          'Supervising the seven specialized units under Procurement & Warehouse',
          'End-to-end importation, port clearing, and nationwide logistics coordination',
          'Direct supplier audit and quality assurance across Turkey, Asia, and Europe',
        ],
        coreCompetencies: [
          'Procurement & Supply Chain Management',
          'Warehouse & Inventory Control',
          'Supplier Negotiation',
          'Importation & Logistics',
          'Cost Management',
          'Team Leadership',
          'Operational Efficiency',
        ],
        keyResponsibilities: [
          'Strategic sourcing and procurement',
          'Supplier management and negotiations',
          'Purchase planning and stock replenishment',
          'Importation, clearing and logistics coordination',
          'Inventory control and warehouse management',
          'Cost control and product quality assurance',
          'Supervising the seven units under Procurement & Warehouse',
          'Procurement approvals, reporting and operational accountability',
        ],
        leadershipApproach:
          'Analytical, systems-driven execution ensuring every product line passes strict quality verification and reaches showrooms and project sites on schedule.',
        leadershipPhilosophy:
          'Operational precision, cost discipline, and zero-compromise quality assurance are the backbone of reliable customer delivery.',
        socials: {
          linkedin: 'https://linkedin.com',
          twitter: 'https://x.com',
          instagram: 'https://instagram.com',
          email: 'procurement@jprocksinternational.com',
          phone: '+234 803 412 8890',
        },
        isExecutive: true,
        isActive: true,
        order: 3,
      },
    ]);
    console.log('[Seed] Executive staff profiles created');
  }

  // 5. Seed or Upgrade Strategic Partners with Logos & Partnership Details
  const partnerCount = await Partner.countDocuments();
  if (partnerCount === 0) {
    await Partner.insertMany(REAL_PARTNERS);
    console.log('[Seed] Strategic partners created');
  } else {
    const missingPartnerLogos = await Partner.exists({ $or: [{ logoUrl: '' }, { logoUrl: { $exists: false } }] });
    if (missingPartnerLogos || partnerCount < 8) {
      for (const pt of REAL_PARTNERS) {
        await Partner.findOneAndUpdate(
          { name: pt.name },
          { $set: pt },
          { upsert: true, new: true }
        );
      }
      // Clean out generic v1 partner titles if replaced
      await Partner.deleteMany({
        name: {
          $in: [
            'Iberia & Ceramiche Architectural Mills',
            'Tier-1 Clean Energy Alliance',
            'Structural & MEP Engineering Guild',
          ],
        },
      });
      console.log('[Seed] Upgraded partners with brand logos & detailed partnership scopes');
    }
  }

  // 6. Seed or Upgrade Gallery Items with real photography
  const galleryCount = await GalleryItem.countDocuments();
  if (galleryCount === 0) {
    await GalleryItem.insertMany(REAL_GALLERY);
    console.log('[Seed] Showroom & gallery items created');
  } else {
    const hasLegacyGallerySvg = await GalleryItem.exists({
      imageUrl: { $regex: '^/assets/images/.*\\.svg$' },
    });
    if (hasLegacyGallerySvg) {
      await GalleryItem.deleteMany({ imageUrl: { $regex: '^/assets/images/.*\\.svg$' } });
      await GalleryItem.insertMany(REAL_GALLERY);
      console.log('[Seed] Upgraded gallery items with real photography');
    }
  }
}

module.exports = { seedIfEmpty };
