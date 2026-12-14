const bcrypt = require('bcryptjs');
const SiteContent = require('../models/SiteContent');
const Product = require('../models/Product');
const Staff = require('../models/Staff');
const Partner = require('../models/Partner');
const GalleryItem = require('../models/GalleryItem');
const AdminUser = require('../models/AdminUser');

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

  // 2. Seed SiteContent singleton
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
            address: 'Plot 14, Lekki-Epe Expressway Architectural Plaza, Victoria Island / Lekki Corridor, Lagos, Nigeria',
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
      heroSlides: [
        {
          title: 'Empolo Luxury Sanitary Wares & Bathroom Suites',
          subtitle: 'Building & Bathroom Finishes',
          category: 'Empolo Products',
          badge: 'Flagship Showroom Collection',
          description:
            'Architectural water closets, freestanding soaking tubs, smart basins, and precision bathroom fixtures engineered for timeless Nigerian residences and hospitality spaces.',
          imageUrl: '/assets/images/hero-empolo-bathroom.svg',
          ctaText: 'Explore Empolo Range',
          ctaLink: '/products.html?category=Empolo%20Products',
          order: 1,
          isActive: true,
        },
        {
          title: 'Precision-Crafted Imported Turkey Security Doors',
          subtitle: 'Architectural Entry Systems',
          category: 'Turkey Doors',
          badge: 'Direct Global Sourcing',
          description:
            'High-security armored steel and timber-clad Turkey doors combining multi-point locking protection with stately modern aesthetics for private homes and estates.',
          imageUrl: '/assets/images/hero-turkey-door.svg',
          ctaText: 'View Turkey Doors',
          ctaLink: '/products.html?category=Turkey%20Doors',
          order: 2,
          isActive: true,
        },
        {
          title: 'Contemporary Porcelain Floor & Wall Tiles',
          subtitle: 'Interior & Exterior Surfaces',
          category: 'Tiles',
          badge: 'Curated Designer Textures',
          description:
            'Large-format marble-veined porcelain, matte architectural stone, and high-traffic commercial tiles stocked across our Lagos and Owerri hubs.',
          imageUrl: '/assets/images/hero-tiles.svg',
          ctaText: 'Browse Tile Collection',
          ctaLink: '/products.html?category=Tiles',
          order: 3,
          isActive: true,
        },
        {
          title: 'Uninterrupted Clean Energy & Solar Power Systems',
          subtitle: 'Solar Power Solutions',
          category: 'Solar Power Solutions',
          badge: '24/7 Energy Independence',
          description:
            'Tier-1 monocrystalline solar panels, hybrid inverters, and lithium battery banks engineered for dependable residential and commercial power.',
          imageUrl: '/assets/images/hero-solar-power.svg',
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
            'Thoughtfully designed, structurally sound residential and commercial developments delivering lasting comfort and strong investment appreciation.',
          imageUrl: '/assets/images/hero-real-estate.svg',
          ctaText: 'View Developments',
          ctaLink: '/products.html?category=Real%20Estate%20Development',
          order: 5,
          isActive: true,
        },
      ],
      stats: [
        { label: 'Year Founded', value: '2014', suffix: '' },
        { label: 'Core Business Sectors', value: '3', suffix: '' },
        { label: 'Strategic Nigerian Hubs', value: '3', suffix: '' },
        { label: 'Projects & Clients Served', value: '2500', suffix: '+' },
      ],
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
          imageUrl: '/assets/images/hero-empolo-bathroom.svg',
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
          imageUrl: '/assets/images/hero-solar-power.svg',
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
          imageUrl: '/assets/images/hero-real-estate.svg',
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
            'Explore Empolo sanitary wares, imported Turkey doors, architectural tiles, solar systems, and property developments.',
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
  }

  // 3. Seed Products
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany([
      {
        name: 'Empolo Venezia Smart Rimless Water Closet',
        slug: 'empolo-venezia-smart-wc',
        category: 'Empolo Products',
        brand: 'Empolo',
        sku: 'EMP-WC-804',
        shortDescription:
          'Luxury monolithic ceramic water closet with soft-close seat, dual-flush tornado siphon, and antibacterial glaze.',
        description:
          'Engineered under our flagship Empolo partnership, the Venezia Rimless Water Closet delivers whisper-quiet vortex flushing, effortless hygiene, and sculpted European contours ideal for executive homes and luxury hotels.',
        specifications: [
          { label: 'Material', value: 'Vitreous High-Fired Porcelain' },
          { label: 'Flush System', value: 'Rimless Tornado Dual-Flush (3L / 4.5L)' },
          { label: 'Rough-In', value: '300mm S-Trap / P-Trap Options' },
          { label: 'Seat', value: 'UF Quick-Release Soft-Close' },
        ],
        features: [
          'Nano-glazed stain-resistant interior',
          'Water-saving dual-flush mechanism',
          'Backed by Empolo authenticity guarantee',
        ],
        priceLabel: 'Request Quote',
        badge: 'Flagship Empolo',
        imageUrl: '/assets/images/hero-empolo-bathroom.svg',
        featuredInHero: true,
        isFeatured: true,
        inStock: true,
        order: 1,
      },
      {
        name: 'Empolo Aurelia Freestanding Stone Resin Bathtub',
        slug: 'empolo-aurelia-freestanding-bathtub',
        category: 'Sanitary Wares',
        brand: 'Empolo',
        sku: 'EMP-TB-310',
        shortDescription:
          'Sculpted freestanding soaking tub with ergonomic lumbar contour, thermal retention walls, and brushed pop-up waste.',
        description:
          'Transform master bathrooms into a private sanctuary with our deep-soak freestanding bathtub. Crafted for superior heat retention and effortless maintenance.',
        specifications: [
          { label: 'Dimensions', value: '1700 x 800 x 580 mm' },
          { label: 'Finish', value: 'Gloss Alpine White' },
          { label: 'Overflow', value: 'Integrated Concealed Slot' },
        ],
        features: ['Ergonomic deep soak', 'Reinforced acrylic-stone composite', 'Anti-slip base'],
        priceLabel: 'Request Quote',
        badge: 'Luxury Suite',
        imageUrl: '/assets/images/product-bathtub.svg',
        featuredInHero: false,
        isFeatured: true,
        inStock: true,
        order: 2,
      },
      {
        name: 'Imperial Thermostatic Rain Shower & Mixer Set',
        slug: 'imperial-thermostatic-rain-shower',
        category: 'Bathroom Accessories',
        brand: 'Empolo',
        sku: 'JPR-ACC-209',
        shortDescription:
          'Solid brass thermostatic overhead rain shower with handheld wand and PVD brushed gold / chrome protection.',
        description:
          'Precision-engineered bathroom mixer and shower column built to resist corrosion and hard water buildup while delivering balanced water pressure.',
        specifications: [
          { label: 'Body Material', value: '59-Grade Solid Brass' },
          { label: 'Cartridge', value: 'Sedal Ceramic Thermostatic Valve' },
          { label: 'Finishes', value: 'Chrome / Matte Black / Brushed Gold' },
        ],
        features: ['Anti-scald 38°C lock', 'Self-cleaning silicone nozzles', '5-year cartridge warranty'],
        priceLabel: 'Request Quote',
        badge: 'Best Seller',
        imageUrl: '/assets/images/product-shower-mixer.svg',
        featuredInHero: false,
        isFeatured: true,
        inStock: true,
        order: 3,
      },
      {
        name: 'Istanbul Armored Royal Turkey Security Door',
        slug: 'istanbul-armored-turkey-door',
        category: 'Turkey Doors',
        brand: 'Anatolia Steel & Wood',
        sku: 'TRK-DR-901',
        shortDescription:
          'Double-leaf and single-leaf imported Turkish steel security doors with walnut veneer cladding and 12-bolt multi-lock.',
        description:
          'Directly imported from Turkey for discerning homeowners and estate developers. Features reinforced internal steel ribs, acoustic thermal insulation, and tamper-proof cylinder protection.',
        specifications: [
          { label: 'Door Leaf Thickness', value: '90mm Armored Steel Core' },
          { label: 'Locking System', value: 'Kale / DAF Multi-Point Central Lock' },
          { label: 'Standard Sizes', value: '960mm / 1200mm / 1500mm x 2100mm' },
        ],
        features: ['Weather & UV resistant finish', 'Fire-retardant acoustic core', 'Heavy-duty adjustable hinges'],
        priceLabel: 'Request Quote',
        badge: 'Imported Turkey',
        imageUrl: '/assets/images/hero-turkey-door.svg',
        featuredInHero: true,
        isFeatured: true,
        inStock: true,
        order: 4,
      },
      {
        name: 'Calacatta Royale 1200x600mm Polished Porcelain Tiles',
        slug: 'calacatta-royale-porcelain-tiles',
        category: 'Tiles',
        brand: 'JP Rocks Architectural Surfaces',
        sku: 'TIL-POR-612',
        shortDescription:
          'Rectified full-body glazed porcelain floor and wall tiles with seamless marble veining and mirror gloss finish.',
        description:
          'High-density porcelain engineered for living rooms, hotel lobbies, and executive offices. Resistant to abrasion, moisture, and heavy foot traffic.',
        specifications: [
          { label: 'Format', value: '1200 x 600 mm & 800 x 800 mm' },
          { label: 'Water Absorption', value: '< 0.5% (PEI Class IV)' },
          { label: 'Edge', value: 'Laser-Rectified Precision Cut' },
        ],
        features: ['Zero-porosity easy clean surface', 'Indoor & covered patio rated', 'Bulk estate supply ready'],
        priceLabel: 'Request Quote',
        badge: 'Architect Choice',
        imageUrl: '/assets/images/hero-tiles.svg',
        featuredInHero: true,
        isFeatured: true,
        inStock: true,
        order: 5,
      },
      {
        name: '10kVA Hybrid Solar & Lithium Power Package',
        slug: '10kva-hybrid-solar-lithium-package',
        category: 'Solar Power Solutions',
        brand: 'JP Rocks Clean Energy',
        sku: 'SOL-10K-LFP',
        shortDescription:
          'Complete 10kVA smart hybrid inverter, 15kWh LiFePO4 lithium battery bank, and 12x 550W monocrystalline panels.',
        description:
          'Designed for Nigerian homes and SMEs seeking silent, fuel-free 24/7 electricity. Includes MPPT solar charge optimization, surge protection, and professional installation.',
        specifications: [
          { label: 'Inverter Output', value: '10kVA / 48V Pure Sine Wave Hybrid' },
          { label: 'Battery Chemistry', value: '15kWh LiFePO4 (6,000+ Cycles)' },
          { label: 'Solar Array', value: '6.6kWp Tier-1 Monocrystalline' },
        ],
        features: ['Supports AC units & pumping machines', 'Mobile app monitoring', 'Tubular & Lithium options available'],
        priceLabel: 'Request Quote',
        badge: '24/7 Clean Power',
        imageUrl: '/assets/images/hero-solar-power.svg',
        featuredInHero: true,
        isFeatured: true,
        inStock: true,
        order: 6,
      },
      {
        name: 'The Burgundy Court — Contemporary Duplex Residences',
        slug: 'the-burgundy-court-residences',
        category: 'Real Estate Development',
        brand: 'JP Rocks Properties',
        sku: 'DEV-LKK-01',
        shortDescription:
          '4-bedroom contemporary terrace & detached residences outfitted with Empolo sanitary wares, Turkey doors, and solar power.',
        description:
          'Signature JP Rocks real estate development combining structural integrity, smart space planning, luxury interior finishes, and integrated clean solar infrastructure.',
        specifications: [
          { label: 'Configuration', value: '4-Bedroom En-Suite + BQ' },
          { label: 'Energy', value: 'Pre-wired Hybrid Solar Ready' },
          { label: 'Finishes', value: 'Empolo Fixtures, Turkey Doors & Porcelain' },
        ],
        features: ['Verified title documentation', '24/7 estate security & drainage', 'Flexible milestone payment plans'],
        priceLabel: 'Investment Inquiry',
        badge: 'Real Estate',
        imageUrl: '/assets/images/hero-real-estate.svg',
        featuredInHero: true,
        isFeatured: true,
        inStock: true,
        order: 7,
      },
    ]);
    console.log('[Seed] Sample products created');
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

  // 5. Seed Partners
  if ((await Partner.countDocuments()) === 0) {
    await Partner.insertMany([
      {
        name: 'Empolo Sanitary Ware',
        category: 'Luxury Bathroom & Sanitary Solutions',
        country: 'Global Flagship Partner',
        description:
          'Our distinguished flagship partner for precision ceramic water closets, wash basins, concealed cisterns, brass mixers, and contemporary bathroom suites stocked directly in our showrooms.',
        logoUrl: '',
        websiteUrl: 'https://empolo.com',
        isFeatured: true,
        isActive: true,
        order: 1,
      },
      {
        name: 'Anatolia Armored Door Works',
        category: 'Precision-Crafted Turkey Doors',
        country: 'Turkey',
        description:
          'Direct Turkish manufacturing partner producing high-security steel-core residential entrance doors, fire-rated commercial doors, and bespoke interior architectural doors.',
        logoUrl: '',
        websiteUrl: '',
        isFeatured: true,
        isActive: true,
        order: 2,
      },
      {
        name: 'Iberia & Ceramiche Architectural Mills',
        category: 'Floor & Wall Tiles',
        country: 'Europe & Asia',
        description:
          'Certified tile manufacturing partners supplying rectified porcelain, marble-effect slabs, and slip-resistant exterior tiles engineered for lasting durability.',
        logoUrl: '',
        websiteUrl: '',
        isFeatured: true,
        isActive: true,
        order: 3,
      },
      {
        name: 'Tier-1 Clean Energy Alliance',
        category: 'Solar Panels, Inverters & Lithium Banks',
        country: 'International Certified OEMs',
        description:
          'Direct OEM partnerships providing high-efficiency monocrystalline PV modules, smart hybrid inverters, and long-cycle LiFePO4 and tubular battery storage.',
        logoUrl: '',
        websiteUrl: '',
        isFeatured: true,
        isActive: true,
        order: 4,
      },
      {
        name: 'Structural & MEP Engineering Guild',
        category: 'Real Estate & Construction Partners',
        country: 'Nigeria',
        description:
          'Collaborative network of certified civil engineers, architects, quantity surveyors, and interior specialists executing JP Rocks property developments.',
        logoUrl: '',
        websiteUrl: '',
        isFeatured: true,
        isActive: true,
        order: 5,
      },
    ]);
    console.log('[Seed] Strategic partners created');
  }

  // 6. Seed Showroom & Gallery Items
  if ((await GalleryItem.countDocuments()) === 0) {
    await GalleryItem.insertMany([
      {
        title: 'Lagos Flagship Showroom Gallery',
        category: 'Lagos Showroom',
        location: 'Lagos Corporate Head Office',
        caption: 'Curated Empolo bathroom suites, illuminated vanity displays, and porcelain feature walls.',
        imageUrl: '/assets/images/showroom-lagos.svg',
        isFeatured: true,
        order: 1,
      },
      {
        title: 'Empolo Contemporary Bathroom Suite',
        category: 'Sanitary & Empolo',
        location: 'Owerri & Lagos Showrooms',
        caption: 'Full contemporary suite installation featuring rimless WC, vessel basin, and brushed brass mixers.',
        imageUrl: '/assets/images/hero-empolo-bathroom.svg',
        isFeatured: true,
        order: 2,
      },
      {
        title: 'Armored Turkey Door Display',
        category: 'Turkey Doors',
        location: 'Lagos Showroom',
        caption: 'Heavy-duty imported Turkish security doors with timber cladding and multi-bolt lock systems.',
        imageUrl: '/assets/images/hero-turkey-door.svg',
        isFeatured: true,
        order: 3,
      },
      {
        title: 'Architectural Porcelain Slab Showcase',
        category: 'Tiles & Finishes',
        location: 'Owerri Regional Branch',
        caption: 'Large-format marble-veined floor and wall tiles staged for architects and interior designers.',
        imageUrl: '/assets/images/hero-tiles.svg',
        isFeatured: false,
        order: 4,
      },
      {
        title: 'Residential Hybrid Solar Deployment',
        category: 'Solar Installations',
        location: 'Lekki, Lagos',
        caption: 'Clean 10kVA solar array and lithium inverter bank delivering uninterrupted residential power.',
        imageUrl: '/assets/images/hero-solar-power.svg',
        isFeatured: true,
        order: 5,
      },
      {
        title: 'JP Rocks Contemporary Villa Estate',
        category: 'Real Estate Projects',
        location: 'Lagos & Owerri Corridor',
        caption: 'Turnkey residential real estate development finished from foundation to luxury interior details.',
        imageUrl: '/assets/images/hero-real-estate.svg',
        isFeatured: true,
        order: 6,
      },
    ]);
    console.log('[Seed] Showroom & gallery items created');
  }
}

module.exports = { seedIfEmpty };
