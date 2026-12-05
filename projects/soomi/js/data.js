/* =====================================================================
   SOOMI — Product data & brand configuration
   ---------------------------------------------------------------------
   Edit this file to change the brand name, currency and products.
   Every page reads from window.SOOMI, so changes here apply everywhere.
   ===================================================================== */

window.SOOMI = window.SOOMI || {};

/* ---------- Brand configuration ---------- */
SOOMI.config = {
  brand: 'Soomi',
  tagline: 'Vegan K-beauty, elevated.',
  currencyPrefix: 'Rs ',     // e.g. '$', '€', 'Rs '
  locale: 'en-PK',           // used for number formatting
  freeShippingOver: 6000,    // free shipping threshold
  shippingFee: 350,
  email: 'hello@soomi.beauty',
  phone: '+92 300 000 0000',
  address: 'Studio 4, Clifton, Karachi',
  instagram: '@soomi.beauty'
};

/* ---------- Products ----------
   id        : unique slug (used in URLs: product.html?id=...)
   category  : 'makeup' | 'skincare' | 'fragrance' | 'body'
   model     : 3D model on the product page: 'lipstick' | 'compact' | 'pencil' | 'dropper' |
               'bottle' (pump) | 'perfume' | 'spray' | 'jar'
   shades    : optional, each { name, hex } — hex recolours the 3D model
   sizes     : optional, each { name, price }
   img       : studio render in assets/img/ — swap for your own photography
------------------------------------ */
SOOMI.products = [
  {
    id: 'glass-dew-lip-tint',
    name: 'Glass Dew Lip Tint',
    category: 'makeup',
    model: 'lipstick',
    price: 2450,
    rating: 4.8,
    reviews: 312,
    badge: 'Bestseller',
    featured: true,
    bestseller: true,
    short: 'A water-light tint with a glass-skin finish.',
    desc: 'Our cult tint melts into lips with a dewy, glass-like sheen that lasts through coffee and conversation. Infused with hyaluronic acid and camellia oil, it hydrates while it tints — no drying, no feathering.',
    ingredients: 'Aqua, Glycerin, Camellia Japonica Seed Oil, Sodium Hyaluronate, Centella Asiatica Extract, Candelilla Wax, Tocopherol (Vitamin E), Natural Fruit Pigments.',
    howTo: 'Apply to the centre of bare lips and blend outward with a fingertip for a gradient look, or layer twice for full colour. Reapply as desired.',
    shades: [
      { name: 'Fig Mist', hex: '#b45a6b' },
      { name: 'Peach Haze', hex: '#e39580' },
      { name: 'Cherry Bomb', hex: '#c3233e' },
      { name: 'Rosewood', hex: '#9d5a5e' }
    ],
    img: 'assets/img/lip.jpg'
  },
  {
    id: 'cloud-cushion-foundation',
    name: 'Cloud Cushion Foundation',
    category: 'makeup',
    model: 'compact',
    price: 4950,
    rating: 4.7,
    reviews: 208,
    badge: 'New',
    featured: true,
    bestseller: true,
    short: 'Weightless, buildable coverage with SPF 40.',
    desc: 'A cloud-soft cushion that blurs, brightens and protects. The breathable formula builds from sheer to medium without caking, while niacinamide and rice ferment keep skin luminous all day.',
    ingredients: 'Aqua, Cyclopentasiloxane, Titanium Dioxide, Niacinamide, Oryza Sativa (Rice) Ferment Filtrate, Glycerin, Zinc Oxide, Squalane (plant-derived), Tocopherol.',
    howTo: 'Press the puff lightly into the cushion and pat onto skin from the centre of the face outward. Layer where more coverage is needed.',
    shades: [
      { name: '13 Porcelain', hex: '#f3dcc8' },
      { name: '21 Natural', hex: '#e9c6a7' },
      { name: '23 Honey', hex: '#d8ad86' },
      { name: '25 Caramel', hex: '#c2906a' }
    ],
    img: 'assets/img/cushion.jpg'
  },
  {
    id: 'silk-veil-cream-blush',
    name: 'Silk Veil Cream Blush',
    category: 'makeup',
    model: 'compact',
    price: 2850,
    rating: 4.9,
    reviews: 174,
    featured: true,
    bestseller: true,
    short: 'A cream-to-powder flush that looks lit from within.',
    desc: 'Silk Veil glides on as a cream and sets to a soft-focus powder finish. The sheer, buildable pigment mimics a natural flush and layers beautifully over cushion foundation.',
    ingredients: 'Caprylic/Capric Triglyceride, Mica, Silica, Candelilla Wax, Jojoba Esters, Sunflower Seed Oil, Natural Mineral Pigments, Tocopherol.',
    howTo: 'Dab a small amount onto the apples of the cheeks and blend upward with fingertips or a dense brush. Build gradually.',
    shades: [
      { name: 'Petal', hex: '#e9a6a6' },
      { name: 'Apricot', hex: '#efa47f' },
      { name: 'Mauve', hex: '#c88fa4' }
    ],
    img: 'assets/img/blush.jpg'
  },
  {
    id: 'feather-brow-pencil',
    name: 'Feather Brow Pencil',
    category: 'makeup',
    model: 'pencil',
    price: 1950,
    rating: 4.6,
    reviews: 96,
    short: 'Ultra-fine tip for hair-like strokes.',
    desc: 'A 1.5 mm micro-tip pencil that draws believable, feathery strokes. The waxy, smudge-resistant formula is firm enough for precision yet never scratchy.',
    ingredients: 'Hydrogenated Vegetable Oil, Synthetic Wax, Carnauba Wax, Kaolin, Iron Oxides, Tocopherol.',
    howTo: 'Fill sparse areas with short, upward strokes following the direction of hair growth. Brush through with the spoolie to soften.',
    shades: [
      { name: 'Taupe', hex: '#8a7466' },
      { name: 'Ash Brown', hex: '#5f4b40' },
      { name: 'Soft Black', hex: '#2f2a28' }
    ],
    img: 'assets/img/brow.jpg'
  },
  {
    id: 'mochi-glow-highlighter',
    name: 'Mochi Glow Highlighter',
    category: 'makeup',
    model: 'compact',
    price: 3250,
    rating: 4.8,
    reviews: 142,
    badge: 'New',
    featured: true,
    short: 'A bouncy balm highlighter with a wet-look sheen.',
    desc: 'Inspired by mochi, this squishy balm highlighter melts into skin for a glossy, glass-skin glow without glitter. Press onto cheekbones for a dewy finish that photographs beautifully.',
    ingredients: 'Ricinus Communis (Castor) Seed Oil, Mica, Candelilla Wax, Squalane, Shea Butter, Tin Oxide, Tocopherol.',
    howTo: 'Warm a little between fingertips and press onto the high points of the face: cheekbones, brow bone, bridge of the nose and cupid\u2019s bow.',
    shades: [
      { name: 'Pearl', hex: '#f1e9e2' },
      { name: 'Champagne', hex: '#e7cfa8' },
      { name: 'Rose Gold', hex: '#d9a596' }
    ],
    img: 'assets/img/glow.jpg'
  },
  {
    id: 'rice-water-cleansing-balm',
    name: 'Rice Water Cleansing Balm',
    category: 'skincare',
    model: 'jar',
    color: '#f1e7d8',
    price: 3650,
    rating: 4.9,
    reviews: 421,
    badge: 'Bestseller',
    bestseller: true,
    short: 'Sorbet-textured balm that melts away makeup.',
    desc: 'The first step of a proper double cleanse. This sorbet balm transforms into a silky oil that dissolves SPF, cushion foundation and waterproof mascara, then rinses to a milk — no tightness, no residue.',
    ingredients: 'Oryza Sativa (Rice) Bran Oil, Cetyl Ethylhexanoate, PEG-free Polyglyceryl-10 Laurate, Oryza Sativa (Rice) Extract, Camellia Sinensis Leaf Extract, Tocopherol.',
    howTo: 'Massage a scoop onto dry skin for 60 seconds. Add water to emulsify, then rinse. Follow with a gentle water-based cleanser.',
    img: 'assets/img/balm.jpg'
  },
  {
    id: 'plant-mucin-repair-serum',
    name: 'Plant Mucin Repair Serum',
    category: 'skincare',
    model: 'dropper',
    color: '#f3c2d3',
    price: 4250,
    rating: 4.8,
    reviews: 289,
    featured: true,
    bestseller: true,
    short: 'Vegan mucin for plump, repaired skin.',
    desc: 'All the bounce of snail mucin, none of the snails. Our bio-fermented plant mucin from okra and yam delivers the same cushiony hydration and barrier repair, layered with five weights of hyaluronic acid.',
    ingredients: 'Aqua, Abelmoschus Esculentus (Okra) Fruit Extract, Dioscorea Japonica Root Extract, Sodium Hyaluronate, Panthenol, Beta-Glucan, Madecassoside.',
    howTo: 'After cleansing and toning, press 2\u20133 drops into damp skin morning and night. Follow with moisturiser.',
    img: 'assets/img/serum.jpg'
  },
  {
    id: 'centella-calm-moisturiser',
    name: 'Centella Calm Moisturiser',
    category: 'skincare',
    model: 'jar',
    color: '#bcd6b8',
    price: 3950,
    rating: 4.7,
    reviews: 198,
    short: 'A gel-cream that soothes redness in minutes.',
    desc: 'Cica-rich, fragrance-free comfort. This gel-cream calms reactive skin with 70% centella leaf water and ceramides, leaving a soft, matte-dewy finish that sits beautifully under makeup.',
    ingredients: 'Centella Asiatica Leaf Water, Glycerin, Squalane, Ceramide NP, Madecassoside, Allantoin, Panthenol, Sodium Hyaluronate.',
    howTo: 'Apply a pearl-sized amount as the last step of your routine, morning and night. Suitable for sensitive skin.',
    img: 'assets/img/cica.jpg'
  },
  {
    id: 'yuzu-blossom-eau-de-parfum',
    name: 'Yuzu Blossom Eau de Parfum',
    category: 'fragrance',
    model: 'perfume',
    color: '#f0d9a8',
    price: 7950,
    rating: 4.9,
    reviews: 87,
    badge: 'New',
    featured: true,
    short: 'Sparkling yuzu, white tea and soft musk.',
    desc: 'A bright, airy scent that opens with yuzu zest and green mandarin, settles into white tea and magnolia, and finishes on a skin-like vegan musk. Clean without being cold.',
    ingredients: 'Alcohol Denat. (sugarcane), Parfum (100% vegan, phthalate-free), Aqua, Citrus Junos Fruit Extract.',
    howTo: 'Spray onto pulse points \u2014 wrists, neck, behind the ears. Do not rub; let the scent settle naturally.',
    sizes: [
      { name: '30 ml', price: 7950 },
      { name: '50 ml', price: 11500 }
    ],
    img: 'assets/img/yuzu.jpg'
  },
  {
    id: 'green-tea-hair-body-mist',
    name: 'Green Tea Hair & Body Mist',
    category: 'fragrance',
    model: 'spray',
    color: '#cfd9c1',
    price: 2950,
    rating: 4.6,
    reviews: 134,
    short: 'A sheer, refreshing mist for hair and skin.',
    desc: 'A dewy green-tea mist you can spray anywhere. Light enough for hair, hydrating enough for skin, with a soft tea-leaf scent that fades gently rather than announcing itself.',
    ingredients: 'Aqua, Camellia Sinensis Leaf Water, Glycerin, Alcohol Denat. (sugarcane), Parfum (vegan), Panthenol.',
    howTo: 'Mist over hair and body after showering or whenever you need a refresh. Safe to use over makeup.',
    sizes: [
      { name: '100 ml', price: 2950 },
      { name: '200 ml', price: 4600 }
    ],
    img: 'assets/img/mist.jpg'
  },
  {
    id: 'camellia-body-oil',
    name: 'Camellia Body Oil',
    category: 'body',
    model: 'bottle',
    color: '#e3b89f',
    price: 3450,
    rating: 4.8,
    reviews: 156,
    bestseller: true,
    short: 'Fast-absorbing dry oil for a satin glow.',
    desc: 'A dry body oil built on Jeju camellia, the oil Korean women have used for centuries. It sinks in fast, leaves a satin sheen, and smells faintly of warm rice and white flowers.',
    ingredients: 'Camellia Japonica Seed Oil, Oryza Sativa (Rice) Bran Oil, Squalane, Simmondsia Chinensis (Jojoba) Seed Oil, Tocopherol, Parfum (vegan).',
    howTo: 'Smooth onto damp skin after showering. A few drops also tame frizz and soften cuticles.',
    img: 'assets/img/oil.jpg'
  },
  {
    id: 'rice-bran-body-scrub',
    name: 'Rice Bran Body Scrub',
    category: 'body',
    model: 'jar',
    color: '#efe3cd',
    price: 2750,
    rating: 4.7,
    reviews: 112,
    short: 'Gentle exfoliation with rice bran and brown sugar.',
    desc: 'A soft, sugar-based scrub that polishes without scratching. Finely milled rice bran brightens while a cushion of camellia oil leaves skin smooth and lightly conditioned.',
    ingredients: 'Sucrose, Oryza Sativa (Rice) Bran Powder, Camellia Japonica Seed Oil, Glycerin, Oryza Sativa (Rice) Extract, Tocopherol, Parfum (vegan).',
    howTo: 'Massage onto damp skin in circular motions, concentrating on elbows and knees. Rinse well. Use 1\u20132 times a week.',
    img: 'assets/img/scrub.jpg'
  }
];

/* ---------- Testimonials (home page) ---------- */
SOOMI.testimonials = [
  { quote: 'The lip tint is the only one that doesn\u2019t dry my lips out. I\u2019ve bought every shade.', name: 'Hira S.', city: 'Lahore' },
  { quote: 'Finally a cushion that matches my skin and doesn\u2019t oxidise by lunch. Obsessed.', name: 'Mariam K.', city: 'Karachi' },
  { quote: 'The plant mucin serum calmed my barrier in a week. Vegan K-beauty done right.', name: 'Ayesha R.', city: 'Islamabad' }
];

/* ---------- Sample reviews (product page) ---------- */
SOOMI.sampleReviews = [
  { name: 'Zara M.', rating: 5, date: 'October 2026', text: 'Beautiful packaging, even better formula. The shade range is thoughtful and the finish is exactly as described.' },
  { name: 'Nadia A.', rating: 5, date: 'September 2026', text: 'I was sceptical about vegan K-beauty but this is genuinely as good as the Seoul brands I used to import.' },
  { name: 'Sana T.', rating: 4, date: 'September 2026', text: 'Lovely texture and lasts well. Would love a travel size next!' }
];
