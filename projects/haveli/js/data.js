/* =========================================================
   Haveli & Co. Realty — data.js
   Single source of truth for listings and filter options.
   Everything on the Home, Properties and Property Details
   pages is rendered from the arrays below. Edit freely.
   ========================================================= */

/** Areas covered. Used by the search bar, filters and footer links. */
const AREAS = ['DHA', 'Gulberg', 'Bahria Town', 'Johar Town', 'Model Town'];

/** Property types. `value` must match the `type` field on each listing. */
const PROPERTY_TYPES = [
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'plot', label: 'Plot' }
];

/**
 * Area conversion used to show square feet for marla/kanal listings.
 * Lahore private housing schemes (DHA, Bahria Town): 1 marla = 225 sq ft, 1 kanal = 20 marla.
 * (Revenue-record marla is 272.25 sq ft — change the number here if you prefer that.)
 */
const SQFT_PER_UNIT = { sqft: 1, marla: 225, kanal: 4500 };

/**
 * Price ranges for the price filter, in PKR.
 * Sale prices (crore) and rent (per month) live on very different scales,
 * so each has its own list. `max: null` means "no upper limit".
 * Ranges are [min, max) — min inclusive, max exclusive.
 */
const PRICE_RANGES = {
  sale: [
    { label: 'Under PKR 3 Crore', min: 0, max: 30000000 },
    { label: 'PKR 3 – 6 Crore', min: 30000000, max: 60000000 },
    { label: 'PKR 6 – 10 Crore', min: 60000000, max: 100000000 },
    { label: 'PKR 10 Crore and above', min: 100000000, max: null }
  ],
  rent: [
    { label: 'Under PKR 100,000/month', min: 0, max: 100000 },
    { label: 'PKR 100,000 – 200,000/month', min: 100000, max: 200000 },
    { label: 'PKR 200,000/month and above', min: 200000, max: null }
  ]
};

/**
 * LISTINGS — field guide
 *  id          unique, URL-safe slug (used in property.html?id=...)
 *  ref         reference number shown to clients
 *  title       card / page title
 *  status      'sale' | 'rent'
 *  type        'house' | 'apartment' | 'plot'
 *  location    one of AREAS (used for filtering)
 *  address     display address
 *  mapQuery    text sent to Google Maps for the embed
 *  price       number in PKR (monthly rent if status is 'rent')
 *  beds/baths  numbers, or null for plots
 *  areaValue   number; areaUnit is 'marla' | 'kanal' | 'sqft'
 *  yearBuilt   number or null;  parking: number or null
 *  featured    true → appears on the Home page (first 6 are shown)
 *  luxury      true → "Luxury" badge and luxury filter
 *  listedDate  ISO date (YYYY-MM-DD), used for "Newest" sorting
 *  description array of paragraphs
 *  amenities   array of short strings
 *  images      array of image URLs (first one is the cover).
 *              Unsplash URLs are resized automatically; local paths also work.
 *  imageAlts   optional array of alt texts (same order as images)
 */
const LISTINGS = [
  {
    id: 'dha-phase6-modern-kanal-residence',
    ref: 'HC-1001',
    title: 'Modern 1 Kanal Residence with Pool',
    status: 'sale',
    type: 'house',
    location: 'DHA',
    address: 'Phase 6, DHA, Lahore',
    mapQuery: 'DHA Phase 6, Lahore, Pakistan',
    price: 145000000,
    beds: 5,
    baths: 6,
    areaValue: 1,
    areaUnit: 'kanal',
    yearBuilt: 2023,
    parking: 3,
    featured: true,
    luxury: true,
    listedDate: '2026-10-14',
    description: [
      'An architect-designed residence on a full kanal in DHA Phase 6, finished to a standard rarely seen on the market. Double-height ceilings, full-height glazing and a calm palette of stone and oak give the ground floor a gallery-like openness, with the living areas opening directly onto a landscaped lawn and a private swimming pool.',
      'Upstairs, five generous bedrooms each have their own bathroom and dressing area, while a self-contained basement hosts a home theatre and gym. Smart-home wiring, a solar-ready roof and a three-car porch complete a home built for comfortable, low-maintenance family living.'
    ],
    amenities: ['Private swimming pool', 'Double-height lounge', 'Home theatre', 'Gym / basement studio', 'Modular kitchen with pantry', 'Smart-home wiring', 'Solar-ready roof', 'Servant quarters', 'Landscaped lawn'],
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3'
    ]
  },
  {
    id: 'gulberg-skyline-luxury-apartment',
    ref: 'HC-1002',
    title: 'Skyline Luxury Apartment',
    status: 'sale',
    type: 'apartment',
    location: 'Gulberg',
    address: 'Main Boulevard, Gulberg III, Lahore',
    mapQuery: 'Main Boulevard, Gulberg III, Lahore, Pakistan',
    price: 45000000,
    beds: 3,
    baths: 3,
    areaValue: 2100,
    areaUnit: 'sqft',
    yearBuilt: 2022,
    parking: 2,
    featured: true,
    luxury: true,
    listedDate: '2026-10-20',
    description: [
      'Set on an upper floor of a landmark tower on Main Boulevard, this three-bedroom apartment pairs skyline views with hotel-style services. The open-plan living and dining space is filled with natural light, and the kitchen is finished with imported cabinetry and appliances.',
      'Residents enjoy a 24/7 concierge, a fitness studio, covered parking and full power backup — all within minutes of Gulberg’s cafés, galleries and offices.'
    ],
    amenities: ['Skyline views', '24/7 concierge', 'Fitness studio', 'Covered parking (2 cars)', 'Full power backup', 'High-speed lifts', 'Imported kitchen', 'CCTV & access control'],
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
      'https://images.unsplash.com/photo-1556911220-bff31c812dba'
    ]
  },
  {
    id: 'bahria-town-sector-c-10-marla-home',
    ref: 'HC-1003',
    title: 'Contemporary 10 Marla Home',
    status: 'sale',
    type: 'house',
    location: 'Bahria Town',
    address: 'Sector C, Bahria Town, Lahore',
    mapQuery: 'Sector C, Bahria Town, Lahore, Pakistan',
    price: 38500000,
    beds: 4,
    baths: 4,
    areaValue: 10,
    areaUnit: 'marla',
    yearBuilt: 2021,
    parking: 2,
    featured: true,
    luxury: false,
    listedDate: '2026-09-28',
    description: [
      'A bright, contemporary 10 marla home in a quiet, well-maintained block of Sector C. The layout is practical and family-friendly, with a spacious TV lounge, separate drawing and dining rooms and an open kitchen with a breakfast counter.',
      'Four bedrooms with attached bathrooms, a covered terrace and a wide driveway. Bahria Town’s boulevards, parks and 24-hour security are right outside the door.'
    ],
    amenities: ['Open-plan kitchen', 'Covered terrace', 'Wide driveway', 'Attached bathrooms', 'Gated community', '24-hour security', 'Nearby parks', 'Underground utilities'],
    images: [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
      'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858'
    ]
  },
  {
    id: 'johar-town-block-r-5-marla-home',
    ref: 'HC-1004',
    title: 'Family Home, 5 Marla',
    status: 'sale',
    type: 'house',
    location: 'Johar Town',
    address: 'Block R, Johar Town, Lahore',
    mapQuery: 'Block R, Johar Town, Lahore, Pakistan',
    price: 23500000,
    beds: 3,
    baths: 3,
    areaValue: 5,
    areaUnit: 'marla',
    yearBuilt: 2019,
    parking: 1,
    featured: false,
    luxury: false,
    listedDate: '2026-10-05',
    description: [
      'A well-kept 5 marla family home on a tree-lined street in Block R, close to schools, markets and the main road. The ground floor holds a drawing room, lounge and kitchen, while three bedrooms sit upstairs, each with an attached bathroom.',
      'Recently repainted with new fittings throughout, it is move-in ready and suits a young family or a dependable rental investment.'
    ],
    amenities: ['Move-in ready', 'New fittings', 'Attached bathrooms', 'Car porch', 'Gas & electricity', 'Near schools', 'Near markets'],
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994',
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c'
    ]
  },
  {
    id: 'model-town-heritage-kanal-residence',
    ref: 'HC-1005',
    title: 'Heritage-Style Kanal Residence',
    status: 'sale',
    type: 'house',
    location: 'Model Town',
    address: 'Block C, Model Town, Lahore',
    mapQuery: 'Block C, Model Town, Lahore, Pakistan',
    price: 117500000,
    beds: 6,
    baths: 6,
    areaValue: 1,
    areaUnit: 'kanal',
    yearBuilt: 2018,
    parking: 4,
    featured: true,
    luxury: true,
    listedDate: '2026-08-30',
    description: [
      'A rare kanal residence in one of Lahore’s most established, leafy neighbourhoods. Brick arches, high ceilings and timber detailing nod to the area’s heritage, while a full renovation in 2024 added modern wiring, plumbing, kitchens and bathrooms.',
      'Six bedrooms, a formal drawing and dining suite, a family lounge opening onto mature gardens and a separate guest annexe — a home with the quiet presence of an older Lahore and none of the compromises.'
    ],
    amenities: ['Mature gardens', 'Guest annexe', 'Formal drawing & dining', 'Renovated 2024', 'Four-car parking', 'Servant quarters', 'Study / library', 'Backup power'],
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750',
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
      'https://images.unsplash.com/photo-1560448075-bb485b067938'
    ]
  },
  {
    id: 'gulberg-furnished-2-bed-apartment-rent',
    ref: 'HC-2001',
    title: 'Furnished 2-Bed Apartment',
    status: 'rent',
    type: 'apartment',
    location: 'Gulberg',
    address: 'Gulberg II, Lahore',
    mapQuery: 'Gulberg II, Lahore, Pakistan',
    price: 145000,
    beds: 2,
    baths: 2,
    areaValue: 1150,
    areaUnit: 'sqft',
    yearBuilt: 2020,
    parking: 1,
    featured: true,
    luxury: false,
    listedDate: '2026-10-22',
    description: [
      'A fully furnished two-bedroom apartment in the heart of Gulberg II, ready for immediate occupancy. Warm wood tones, a comfortable lounge and a well-equipped kitchen make it ideal for professionals or small families.',
      'The building offers secure parking, generator backup and a lift. Restaurants, shops and Gulberg’s main offices are within walking distance. Minimum one-year lease.'
    ],
    amenities: ['Fully furnished', 'Air-conditioned', 'Equipped kitchen', 'Secure parking', 'Generator backup', 'Lift access', 'High-speed internet ready'],
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb'
    ]
  },
  {
    id: 'dha-phase5-10-marla-house-rent',
    ref: 'HC-2002',
    title: '10 Marla Family House for Rent',
    status: 'rent',
    type: 'house',
    location: 'DHA',
    address: 'Phase 5, DHA, Lahore',
    mapQuery: 'DHA Phase 5, Lahore, Pakistan',
    price: 280000,
    beds: 4,
    baths: 4,
    areaValue: 10,
    areaUnit: 'marla',
    yearBuilt: 2020,
    parking: 2,
    featured: false,
    luxury: false,
    listedDate: '2026-10-09',
    description: [
      'A well-maintained 10 marla house in DHA Phase 5, available for a long-term family tenancy. Four bedrooms with attached bathrooms, a large lounge, separate dining room and a fitted kitchen with a utility area.',
      'A covered porch for two vehicles, a small lawn and a quiet street close to parks, schools and the commercial area. Lease terms to be agreed; one-year minimum.'
    ],
    amenities: ['Fitted kitchen', 'Small lawn', 'Covered car porch', 'Attached bathrooms', 'Utility area', 'Gated community', 'Near parks & schools'],
    images: [
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be',
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83',
      'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8',
      'https://images.unsplash.com/photo-1556911220-bff31c812dba'
    ]
  },
  {
    id: 'bahria-town-sector-e-2-bed-apartment-rent',
    ref: 'HC-2003',
    title: '2-Bed Apartment, Sector E',
    status: 'rent',
    type: 'apartment',
    location: 'Bahria Town',
    address: 'Sector E, Bahria Town, Lahore',
    mapQuery: 'Sector E, Bahria Town, Lahore, Pakistan',
    price: 85000,
    beds: 2,
    baths: 2,
    areaValue: 950,
    areaUnit: 'sqft',
    yearBuilt: 2022,
    parking: 1,
    featured: false,
    luxury: false,
    listedDate: '2026-10-18',
    description: [
      'A bright two-bedroom apartment on an upper floor in Sector E, with an open living area and a balcony overlooking the green belt. Tiled floors, fitted wardrobes and a modern kitchen come as standard.',
      'The complex has 24-hour security, lift access and dedicated parking, with the Bahria Town commercial strip and mosque a short walk away.'
    ],
    amenities: ['Balcony with green-belt view', 'Fitted wardrobes', 'Modern kitchen', 'Lift access', 'Dedicated parking', '24-hour security'],
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267',
      'https://images.unsplash.com/photo-1560448075-bb485b067938',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858'
    ]
  },
  {
    id: 'dha-phase8-1-kanal-residential-plot',
    ref: 'HC-3001',
    title: '1 Kanal Residential Plot',
    status: 'sale',
    type: 'plot',
    location: 'DHA',
    address: 'Phase 8, DHA, Lahore',
    mapQuery: 'DHA Phase 8, Lahore, Pakistan',
    price: 69000000,
    beds: null,
    baths: null,
    areaValue: 1,
    areaUnit: 'kanal',
    yearBuilt: null,
    parking: null,
    featured: true,
    luxury: false,
    listedDate: '2026-10-02',
    description: [
      'A level, ready-to-build one kanal plot in a developed block of DHA Phase 8, with all main utilities in place. Title and transfer documents are clear, and the plot sits on a wide street close to parks and the Phase 8 commercial area.',
      'Ideal for building a bespoke family home or holding as a long-term investment. We can introduce trusted architects and builders and manage the transfer on your behalf.'
    ],
    amenities: ['Possession ready', 'Clear title & documents', 'Developed street', 'Underground utilities', 'Gated community', 'Near parks', 'Near commercial area'],
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef',
      'https://images.unsplash.com/photo-1500076656116-558758c991c1',
      'https://images.unsplash.com/photo-1449844908441-8829872d2607',
      'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09'
    ]
  },
  {
    id: 'johar-town-block-j-10-marla-corner-plot',
    ref: 'HC-3002',
    title: '10 Marla Corner Plot',
    status: 'sale',
    type: 'plot',
    location: 'Johar Town',
    address: 'Block J, Johar Town, Lahore',
    mapQuery: 'Block J, Johar Town, Lahore, Pakistan',
    price: 39500000,
    beds: null,
    baths: null,
    areaValue: 10,
    areaUnit: 'marla',
    yearBuilt: null,
    parking: null,
    featured: false,
    luxury: false,
    listedDate: '2026-09-15',
    description: [
      'A corner 10 marla plot in Block J with double frontage and excellent natural light. The location is close to schools, hospitals and the main commercial strip, and all utilities are available at the boundary.',
      'Documentation is complete and verified by our legal team. Corner plots in the area are scarce — a strong opportunity for a family build.'
    ],
    amenities: ['Corner plot, double frontage', 'Verified documents', 'Utilities at boundary', 'Near schools & hospitals', 'Near main commercial strip'],
    images: [
      'https://images.unsplash.com/photo-1500076656116-558758c991c1',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef',
      'https://images.unsplash.com/photo-1449844908441-8829872d2607',
      'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6'
    ]
  }
];
