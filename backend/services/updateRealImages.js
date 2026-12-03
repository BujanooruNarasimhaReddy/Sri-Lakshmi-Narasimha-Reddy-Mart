const { initDatabase } = require('../config/database');
const { defineModels } = require('../models');

const IMAGE_DICTIONARY = {
  // Rice & Grains
  'RIC-BAS-001': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
  'RIC-SON-002': 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=600&q=80',
  'RIC-BRN-003': 'https://images.unsplash.com/photo-1594489428504-5c0c480a15fd?auto=format&fit=crop&w=600&q=80',
  'RIC-RAW-004': 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80',
  'RIC-IDL-005': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
  'FLR-ATT-006': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  'GRN-RAG-007': 'https://images.unsplash.com/photo-1607672632458-9eb56696346b?auto=format&fit=crop&w=600&q=80',
  'GRN-JOW-008': 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
  'GRN-BAJ-009': 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
  'GRN-MIL-010': 'https://images.unsplash.com/photo-1607672632458-9eb56696346b?auto=format&fit=crop&w=600&q=80',
  'FLR-CRN-011': 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=600&q=80',

  // Dals & Pulses
  'DAL-TOO-012': 'https://images.unsplash.com/photo-1585994192701-f2f2cf58adfd?auto=format&fit=crop&w=600&q=80',
  'DAL-MOO-013': 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80',
  'DAL-URA-014': 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=600&q=80',
  'DAL-CHA-015': 'https://images.unsplash.com/photo-1610484826967-09c5720778c7?auto=format&fit=crop&w=600&q=80',
  'DAL-MAS-016': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
  'DAL-GRN-017': 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=600&q=80',
  'DAL-KAB-018': 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=600&q=80',
  'DAL-RAJ-019': 'https://images.unsplash.com/photo-1551462147-37885acc36f1?auto=format&fit=crop&w=600&q=80',
  'DAL-BLK-020': 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=600&q=80',

  // Cooking Oils & Ghee
  'OIL-SUN-021': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
  'OIL-GNT-022': 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80',
  'OIL-RCB-023': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
  'OIL-PLM-024': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
  'OIL-MST-025': 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80',
  'OIL-COC-026': 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=600&q=80',
  'OIL-SES-027': 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80',
  'GHE-AMU-028': 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?auto=format&fit=crop&w=600&q=80',

  // Vegetables
  'VEG-TOM-029': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
  'VEG-POT-030': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
  'VEG-ONI-031': 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80',
  'VEG-BRI-032': 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
  'VEG-CAR-033': 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80',
  'VEG-BEA-034': 'https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?auto=format&fit=crop&w=600&q=80',
  'VEG-CAB-035': 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=600&q=80',
  'VEG-CAU-036': 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=600&q=80',
  'VEG-SPI-037': 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80',
  'VEG-CHI-038': 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80',
  'VEG-DRU-039': 'https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?auto=format&fit=crop&w=600&q=80',
  'VEG-LAD-040': 'https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?auto=format&fit=crop&w=600&q=80',

  // Fruits
  'FRU-APP-041': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
  'FRU-BAN-042': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80',
  'FRU-ORA-043': 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=600&q=80',
  'FRU-MAN-044': 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
  'FRU-GRA-045': 'https://images.unsplash.com/photo-1596363505729-4190a9506133?auto=format&fit=crop&w=600&q=80',
  'FRU-POM-046': 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80',
  'FRU-PAP-047': 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=600&q=80',
  'FRU-WAT-048': 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80',
  'FRU-GUA-049': 'https://images.unsplash.com/photo-1536511135897-4009028882b5?auto=format&fit=crop&w=600&q=80',
  'FRU-PIN-050': 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=600&q=80',

  // Dairy Products
  'DAI-MIL-051': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
  'DAI-CUR-052': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80',
  'DAI-BUT-053': 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&q=80',
  'DAI-CHE-054': 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=600&q=80',
  'DAI-PAN-055': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
  'DAI-BTM-056': 'https://images.unsplash.com/photo-1528751014936-863e6e7a319c?auto=format&fit=crop&w=600&q=80',
  'DAI-YOG-057': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80',

  // Spices
  'SPC-TUR-058': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
  'SPC-CHI-059': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
  'SPC-COR-060': 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=600&q=80',
  'SPC-GAR-061': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
  'SPC-CUM-062': 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=600&q=80',
  'SPC-PEP-063': 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=600&q=80',
  'SPC-CAR-064': 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
  'SPC-CLO-065': 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
  'SPC-CIN-066': 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
  'SPC-MUS-067': 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=600&q=80',

  // Snacks & Beverages
  'SNC-PAR-068': 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80',
  'SNC-BRI-069': 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80',
  'SNC-LAY-070': 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80',
  'SNC-HAL-071': 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80',
  'SNC-CAD-072': 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80',
  'SNC-THU-073': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
  'SNC-REA-074': 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
  'BEV-TEA-075': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
  'BEV-COF-076': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  'BEV-HOR-077': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',

  // Household & Personal
  'HSD-SUR-078': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'HSD-VIM-079': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'HSD-LIZ-080': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'HSD-HAR-081': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'HSD-SCO-082': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'HSD-GAR-083': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'HSD-AER-084': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'HSD-TIS-085': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80',
  'PER-DET-086': 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=600&q=80',
  'PER-HNS-087': 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80',
  'PER-COL-088': 'https://images.unsplash.com/photo-1559591937-e105e1974ff7?auto=format&fit=crop&w=600&q=80',
  'PER-ORA-089': 'https://images.unsplash.com/photo-1559591937-e105e1974ff7?auto=format&fit=crop&w=600&q=80',
  'PER-BAJ-090': 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=600&q=80',
  'PER-HIM-091': 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
  'PER-VAS-092': 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
  'PER-DET-093': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
  'BAB-PAM-094': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
  'BAB-WIP-095': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
  'BAB-SOA-096': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
  'BAB-SHA-097': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
  'BAB-CER-098': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',

  // Pooja & Others
  'POJ-CAM-099': 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=600&q=80',
  'POJ-AGA-100': 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=600&q=80',
  'OTH-DRY-101': 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80',
  'OTH-BAK-102': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  'OTH-KIT-103': 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80',
};

async function updateRealImages() {
  const { sequelize } = await initDatabase();
  const models = defineModels();

  console.log('[REAL IMAGES] Updating all products with authentic high-resolution grocery photos...');

  const products = await models.Product.findAll();
  for (const p of products) {
    const realImg = IMAGE_DICTIONARY[p.sku];
    if (realImg) {
      await p.update({ image: realImg });
    } else {
      // Default fallback category photo
      await p.update({
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
      });
    }
  }

  console.log(`[REAL IMAGES] ${products.length} products updated with real photos!`);

  // Seed Banners
  console.log('[BANNERS] Seeding official supermarket offer banners...');
  await models.Banner.sync();
  const existingBanners = await models.Banner.count();
  if (existingBanners === 0) {
    const defaultBanners = [
      {
        title: 'SUPER BUMPER GROCERY SALE',
        subtitle: 'Flat 40% Off on Basmati Rice, Sona Masoori & Organic Pulses',
        tag: 'MEGA SAVINGS FESTIVAL',
        discount: 'FLAT 40% OFF',
        link: '/category/rice-grains',
        imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
        position: 'hero',
        sortOrder: 1,
      },
      {
        title: '100% FARM FRESH VEGETABLES',
        subtitle: 'Handpicked daily at 5:00 AM from local farms',
        tag: 'DIRECT FROM FARMERS',
        discount: 'UP TO 35% OFF',
        link: '/category/vegetables',
        imageUrl: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=1200&q=80',
        position: 'hero',
        sortOrder: 2,
      },
      {
        title: 'PURE DESI COW GHEE & COOKING OILS',
        subtitle: 'Cold-pressed sunflower, groundnut oils and golden aromatic butter ghee',
        tag: 'PURITY GUARANTEED',
        discount: 'UP TO 25% OFF',
        link: '/category/cooking-oils-ghee',
        imageUrl: 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?auto=format&fit=crop&w=1200&q=80',
        position: 'hero',
        sortOrder: 3,
      },
      {
        title: 'WEEKEND MAHA GROCERY LOOT',
        subtitle: 'Extra 10% Instant Cashback with SBI / HDFC UPI Payments',
        tag: 'BANK SPECIAL OFFER',
        discount: 'EXTRA 10% CASHBACK',
        link: '/category/all',
        imageUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80',
        position: 'promo',
        sortOrder: 1,
      },
      {
        title: 'FRESH ORCHARD FRUITS FESTIVAL',
        subtitle: 'Sweet Banganapalli Mangoes, Royal Apples & Black Grapes',
        tag: 'SEASONAL HARVEST',
        discount: 'FLAT 25% OFF',
        link: '/category/fruits',
        imageUrl: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=800&q=80',
        position: 'promo',
        sortOrder: 2,
      },
      {
        title: 'POOJA SAMAGRI & DRY FRUITS DHAMAKA',
        subtitle: 'Pure Bhimseni Camphor, Agarbatti & Premium California Almonds',
        tag: 'FESTIVAL SPECIAL',
        discount: 'BUY 1 GET 1 AT 50%',
        link: '/category/pooja-items-others',
        imageUrl: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
        position: 'promo',
        sortOrder: 3,
      },
    ];

    for (const b of defaultBanners) {
      await models.Banner.create(b);
    }
    console.log('[BANNERS] Default offer banners seeded successfully!');
  }

  process.exit(0);
}

updateRealImages().catch(err => {
  console.error(err);
  process.exit(1);
});
