export const CATEGORIES = [
  'All categories',
  'Food & drink',
  'Beauty & wellness',
  'Home & living',
  'Tech & gadgets',
  'Software & services',
  'Fashion & accessories',
]

export const TOPIC_LABELS = [
  'All drops',
  'Food & drink',
  'Beauty',
  'Home',
  'Tech',
  'Software',
  'Fashion',
]

export const CATEGORY_CODES = {
  'Food & drink': 'food',
  'Beauty & wellness': 'beauty',
  'Home & living': 'home',
  'Tech & gadgets': 'tech',
  'Software & services': 'software',
  'Fashion & accessories': 'fashion',
}

export const SORT_OPTIONS = [
  'Newest',
  'Highest bid',
  'Ending soon',
  'Price: low to high',
]

export const STOREFRONT_MODES = ['List on EarlyStage', 'Embed product page']

export const LEAD_STAGES = ['New', 'Contacted', 'Closed']

export const DAY_MS = 86_400_000
export const IST_OFFSET_MS = 19_800_000 // +05:30
export const HOUR_MS = 3_600_000
export const LISTING_TTL_DAYS = 60
export const AUCTION_SLOTS = 20

export const STORAGE_KEY = 'earlystage-auctions-v2'
export const MAX_BID_AMOUNT = 99_999_999

export const SEED_PRICES = [
  899, 349, 1299, 2499, 499, 799,
  549, 1499, 1199, 3299, 399, 949, 299,
  699, 449, 1899, 699, 1199, 249, 849,
]
export const SEED_DAYS = [
  60, 54, 42, 3, 6, 18,
  38, 35, 32, 29, 26, 24, 21,
  19, 16, 14, 12, 10, 7, 5,
]
export const SEED_BIDS = [
  245000, 120000, 95000, 38000, 42000, 55000,
  34000, 31500, 28900, 26400, 24000, 22200, 19800,
  17500, 15900, 14200, 12800, 11200, 9600, 8500,
]

export const BASE_PRODUCTS = [
  {
    id: 1,
    brand: 'Kalyan Botanicals',
    title: 'The everyday care kit',
    city: 'Pune',
    category: 'Beauty & wellness',
    stage: 'First batch',
    pitch: 'A gentle daily ritual created in small batches.',
    story:
      'Two everyday essentials in one gentle skincare ritual — formulated in Pune in small batches using simple botanical ingredients and listening closely to the first customers who try them.',
    offer: 'Request a first-batch invitation',
    photo: '',
  },
  {
    id: 2,
    brand: 'Nirmala Pantry',
    title: 'Ancient grains discovery box',
    city: 'Coimbatore',
    category: 'Food & drink',
    stage: 'Live drop',
    pitch: 'Regional grains and spices, from farm to pantry.',
    story:
      'A tasting box of toasted millet snacks seasoned with curry leaves and regional spices. Explore the embedded interactive preview below to inspect pack options.',
    offer: 'Join a tasting interest list',
    photo: '',
  },
  {
    id: 3,
    brand: 'Clay & Co.',
    title: 'Terracotta desk collection',
    city: 'Bengaluru',
    category: 'Home & living',
    stage: 'Beta test',
    pitch: 'Warm, considered objects for your everyday space.',
    story:
      'Handmade terracotta for your desk — from fluted pen pot to catchall tray and minimal vase. Designed for people who value warm, durable materials.',
    offer: 'Become a beta tester',
    photo: '',
  },
  {
    id: 4,
    brand: 'NomadCraft',
    title: 'AeroBrew travel brewer',
    city: 'Mumbai',
    category: 'Tech & gadgets',
    stage: 'Early access',
    pitch: 'A compact travel coffee ritual, wherever you go.',
    story:
      'Brew a fresh espresso-style cup wherever the road takes you. Compact, USB-rechargeable concept hardware built for frequent travellers.',
    offer: 'Ask for an early demo',
    photo: '',
  },
  {
    id: 5,
    brand: 'PaperTrail',
    title: 'Calm project workspace',
    city: 'Hyderabad',
    category: 'Software & services',
    stage: 'Beta test',
    pitch: 'One quiet place to organise a small founder team.',
    story:
      'A simple, distraction-free project board crafted for early-stage teams. Clear lanes, light workflows, and predictable monthly pricing.',
    offer: 'Register for a walkthrough',
    photo: '',
  },
  {
    id: 6,
    brand: 'Thread & Field',
    title: 'Everyday carry tote',
    city: 'Jaipur',
    category: 'Fashion & accessories',
    stage: 'First batch',
    pitch: 'A thoughtful carry bag for work and weekend.',
    story:
      'A roomy striped canvas tote crafted in Jaipur for workdays and weekend errands. Gathering shape, strap, and interior-pocket feedback from early adopters.',
    offer: 'Register interest in first batch',
    photo: '',
  },
  {
    id: 7,
    brand: 'Sahyadri Roasters',
    title: 'Monsoon pour-over drip bags',
    city: 'Chikmagalur',
    category: 'Food & drink',
    stage: 'First batch',
    pitch: 'Single-estate Arabica brewed in three minutes.',
    story: 'Small-lot medium roast coffee sealed into compostable drip bags directly from shade-grown estates in Chikmagalur.',
    offer: 'Request a tasting flight',
    photo: '/drops/sahyadri.jpg',
  },
  {
    id: 8,
    brand: 'Kora Living',
    title: 'Handloom linen table runner',
    city: 'Panipat',
    category: 'Home & living',
    stage: 'Live drop',
    pitch: 'Breathable natural weaves for unhurried meals.',
    story: 'Woven on traditional pit looms using unbleached oatmeal cotton-linen blends with muted terracotta stripes.',
    offer: 'Reserve from batch one',
    photo: '/drops/kora.jpg',
  },
  {
    id: 9,
    brand: 'Veda Glow',
    title: 'Saffron & kumkumadi night oil',
    city: 'Mysuru',
    category: 'Beauty & wellness',
    stage: 'First batch',
    pitch: 'Cold-pressed botanical elixir for overnight renewal.',
    story: 'Formulated in Mysuru with Kashmiri saffron threads, sandalwood, and rosehip in small numbered batches.',
    offer: 'Join the skincare waitlist',
    photo: '/drops/veda.jpg',
  },
  {
    id: 10,
    brand: 'PulseDeck',
    title: 'Minimal mechanical macropad',
    city: 'Pune',
    category: 'Tech & gadgets',
    stage: 'Early access',
    pitch: 'One-hand shortcut control for designers and devs.',
    story: 'CNC-machined matte aluminum macropad with hot-swappable tactile switches and a precision rotary knob.',
    offer: 'Pre-order early unit',
    photo: '/drops/pulsedeck.jpg',
  },
  {
    id: 11,
    brand: 'LedgerLoop',
    title: 'Simple GST invoice app',
    city: 'Ahmedabad',
    category: 'Software & services',
    stage: 'Beta test',
    pitch: 'Send compliant GST invoices in under 20 seconds.',
    story: 'Built for solo founders, studios, and growing D2C brands in India with auto GST calculation and CA exports.',
    offer: 'Claim free beta access',
    photo: '/drops/ledgerloop.jpg',
  },
  {
    id: 12,
    brand: 'Dhaaga Studio',
    title: 'Block-print weekend scarf',
    city: 'Jodhpur',
    category: 'Fashion & accessories',
    stage: 'First batch',
    pitch: 'Natural indigo cotton printed by hand.',
    story: 'Featherlight mul cotton scarves carved and stamped with wooden blocks by fourth-generation artisans in Jodhpur.',
    offer: 'Browse the debut print run',
    photo: '/drops/dhaaga.jpg',
  },
  {
    id: 13,
    brand: 'Mitti & Malt',
    title: 'Small-batch jaggery cacao bar',
    city: 'Kochi',
    category: 'Food & drink',
    stage: 'Live drop',
    pitch: 'Single-origin Idukki cacao sweetened with palm jaggery.',
    story: 'Bean-to-bar 70% dark chocolate stone-ground for 48 hours in Kochi with zero refined sugar.',
    offer: 'Order a sample box',
    photo: '/drops/mitti.jpg',
  },
  {
    id: 14,
    brand: 'Aroma House',
    title: 'Cedar & vetiver soy candle',
    city: 'Dehradun',
    category: 'Home & living',
    stage: 'First batch',
    pitch: 'Earthy Himalayan woods with a crackling wood wick.',
    story: 'Hand-poured into reusable matte ceramic jars using pure soy wax and essential oils inspired by Dehradun forests.',
    offer: 'Get launch pricing',
    photo: '/drops/aroma.jpg',
  },
  {
    id: 15,
    brand: 'Solace Labs',
    title: 'Cooling aloe & mint mist',
    city: 'Nashik',
    category: 'Beauty & wellness',
    stage: 'Beta test',
    pitch: 'Instant midday hydration for hot commutes.',
    story: 'A fine micro-mist blending organic aloe vera hydrosol, cucumber extract, and crisp mint leaf in frosted glass.',
    offer: 'Try the summer batch',
    photo: '/drops/solace.jpg',
  },
  {
    id: 16,
    brand: 'VoltClip',
    title: 'Pocket MagSafe power bank',
    city: 'Noida',
    category: 'Tech & gadgets',
    stage: 'Early access',
    pitch: 'Ultra-slim 5000mAh snap-on wireless charge.',
    story: 'Engineered to stay cool and featherlight on the back of your phone with pass-through USB-C fast charging.',
    offer: 'Join early hardware batch',
    photo: '/drops/voltclip.jpg',
  },
  {
    id: 17,
    brand: 'DeskPilot',
    title: 'Founder investor update tool',
    city: 'Gurugram',
    category: 'Software & services',
    stage: 'Beta test',
    pitch: 'Monthly metrics and updates sent in five minutes.',
    story: 'Keep angels, advisors, and early believers aligned with clean monthly snapshots and KPI charts.',
    offer: 'Start your free workspace',
    photo: '/drops/deskpilot.jpg',
  },
  {
    id: 18,
    brand: 'Zari Craft',
    title: 'Hand-stitched vegan leather wallet',
    city: 'Kanpur',
    category: 'Fashion & accessories',
    stage: 'First batch',
    pitch: 'Slim saddle-stitched bifold made to age gracefully.',
    story: 'Crafted from durable plant-tanned vegan leather with waxed linen thread and six quick-draw card slots.',
    offer: 'Reserve debut edition',
    photo: '/drops/zari.svg',
  },
  {
    id: 19,
    brand: 'Kokum Pop',
    title: 'Sparkling coastal fruit soda',
    city: 'Ratnagiri',
    category: 'Food & drink',
    stage: 'Live drop',
    pitch: 'Crisp Konkan kokum, sea salt, and gentle fizz.',
    story: 'A refreshing low-sugar craft soda pressed from sun-dried Ratnagiri kokum berries with zero artificial colours.',
    offer: 'Get the 4-can trial pack',
    photo: '/drops/kokum.svg',
  },
  {
    id: 20,
    brand: 'LoomCraft',
    title: 'Woven jute desk organizer',
    city: 'Kolkata',
    category: 'Home & living',
    stage: 'First batch',
    pitch: 'Tidy stationery storage spun from golden jute.',
    story: 'Braided by women-led craft collectives near Kolkata using natural golden jute and braided cotton trim.',
    offer: 'Request wholesale or retail',
    photo: '/drops/loomcraft.jpg',
  },
]

export const ARCHIVE_PRODUCTS = [
  {
    id: 101,
    brand: 'Field Notes Studio',
    title: 'The little notebook',
    city: 'Kochi',
    category: 'Home & living',
    stage: 'Graduated',
    pitch: 'A completed 60-day launch, now archived.',
    story:
      'An illustrative archived product whose 60-day showcase has wrapped up. Past launches stay browseable in the archive without accepting new interest requests.',
    offer: 'Archive only',
    price: 450,
    days: 0,
    archive: true,
    code: 'home',
  },
]

export const FAQ_ITEMS = [
  {
    q: 'When does the daily brand auction run?',
    a: 'Every day from 9:00 AM IST inclusive until 4:00 PM IST exclusive. Outside those hours, you can still submit a brand page for review and test hypothetical ranks using the bid calculator.',
  },
  {
    q: 'How are ties broken on equal bids?',
    a: 'Earlier submissions win ties. Raising an existing bid creates a new timestamp at the higher amount, so bidding decisively early matters if you want a podium spot (#1 King slot, #2 Runner-up, or #3 Contender).',
  },
  {
    q: 'Can one brand hold multiple daily slots?',
    a: 'No. Brand identity is normalized by name so each distinct brand can compete for one slot per day — keeping all 20 daily launches diverse.',
  },
  {
    q: 'How long do winning brands stay live?',
    a: 'Winning top-20 brands go live for 60 days from auction close. After 60 days, they gracefully graduate into the Past Launches archive where shoppers can still browse them.',
  },
  {
    q: 'What is the difference between native and embedded storefronts?',
    a: 'Native listings display cleanly right on EarlyStage.in with product photos, pricing, story, and an interest form. Embedded listings also let shoppers load your HTTPS product page inside a sandboxed frame — with a direct link fallback for sites that restrict embedding.',
  },
  {
    q: 'Are real payments or emails sent in this workspace?',
    a: 'No. All bids, listings, and interest notes are simulated locally (or stored in your local MongoDB dev database when connected). No charges, orders, or outbound messages are sent.',
  },
]
