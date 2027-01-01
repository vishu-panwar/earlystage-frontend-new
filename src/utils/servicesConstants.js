export const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All services' },
  { id: 'development', label: 'Web & apps' },
  { id: 'automation', label: 'Automation' },
  { id: 'registration', label: 'Registration & tax' },
  { id: 'legal', label: 'Legal & IP' },
  { id: 'branding', label: 'Branding' },
  { id: 'commerce', label: 'E-commerce' },
]

export const SERVICE_TIMELINES = [
  'ASAP (within 2 weeks)',
  'Within 1 month',
  '1 – 3 months',
  'Flexible',
]

export const ENQUIRY_STATUSES = [
  'Requested',
  'Quoted',
  'In Progress',
  'Completed',
  'Closed',
]

export const FALLBACK_SERVICES = [
  {
    id: 'web',
    slug: 'web',
    title: 'Website development',
    category: 'development',
    description: 'Launch a mobile-friendly website with custom pages and enquiry forms.',
    keywords: 'web design development landing page seo wordpress website',
    image: '/services/service-2.webp',
    included: [
      'Plan the pages, navigation and content for your site.',
      'Design layouts for mobile and desktop, including enquiry forms.',
      'Test links, forms and page speed before launch.',
    ],
  },
  {
    id: 'app',
    slug: 'app',
    title: 'App development',
    category: 'development',
    description: 'Build, test and launch a mobile app for iOS, Android or both.',
    keywords: 'mobile apps android ios design prototype',
    image: '/services/service-3.webp',
    included: [
      'Map your core features and create a clickable prototype.',
      'Develop the app for your chosen platforms and connect your APIs.',
      'Test key flows and prepare your app store submission.',
    ],
  },
  {
    id: 'automation',
    slug: 'automation',
    title: 'Business automation',
    category: 'automation',
    description: 'Connect your tools to automate follow-ups, invoices and order updates.',
    keywords: 'workflow business zapier crm tools whatsapp email automation ai integration',
    image: '/services/service-4.webp',
    included: [
      'Identify tasks you repeat and the tools involved.',
      'Connect forms, order systems or customer databases.',
      'Test triggers and alerts, then document how to maintain them.',
    ],
  },
  {
    id: 'company',
    slug: 'company',
    title: 'Company registration',
    category: 'registration',
    description: 'Set up a private limited company, an LLP or a One Person Company.',
    keywords: 'company registration incorporation firm private limited pvt ltd llp opc',
    image: '/services/service-5.webp',
    included: [
      'Compare business structures and list the documents you’ll need.',
      'Prepare your proposed name and incorporation paperwork.',
      'Review the filing steps and plan for follow-up queries.',
    ],
    officialNote:
      'Government fees may apply. The relevant authority decides whether to approve your application.',
  },
  {
    id: 'gst',
    slug: 'gst',
    title: 'GST registration',
    category: 'registration',
    description: 'Check if you need a GSTIN and get help filing your application.',
    keywords: 'gst tax gstin goods services tax registration',
    image: '/services/service-6.webp',
    included: [
      'Review your business activity and state of operation.',
      'Get a checklist of the documents for your GST application.',
      'Prepare the application and learn how to check its status.',
    ],
    officialNote:
      'Government fees may apply. The relevant authority decides whether to approve your application.',
  },
  {
    id: 'msme',
    slug: 'msme',
    title: 'MSME registration',
    category: 'registration',
    description: 'Check your MSME eligibility and apply for free on the Udyam portal.',
    keywords: 'msme registration udyam udhyam small business certificate',
    image: '/services/service-7.webp',
    included: [
      'Check whether your business qualifies for Udyam registration.',
      'Review the information required on the official portal.',
      'Learn how to access your registration certificate.',
    ],
    officialNote: 'Udyam registration is free. Apply directly on the ',
    officialLink: 'https://udyamregistration.gov.in/',
    officialLinkLabel: 'official government portal',
  },
  {
    id: 'trademark',
    slug: 'trademark',
    title: 'Trademark registration',
    category: 'legal',
    description: 'Search for similar trademarks and file an application for your name or logo.',
    keywords: 'trademark tm brand name trademark registration intellectual property legal ip',
    image: '/services/service-8.webp',
    included: [
      'Identify the name or logo you want to protect.',
      'Review relevant trademark classes and search for similar marks.',
      'Prepare your application and understand the examination process.',
    ],
    officialNote:
      'Government fees may apply. The relevant authority decides whether to approve your application.',
  },
  {
    id: 'branding',
    slug: 'branding',
    title: 'Brand identity design',
    category: 'branding',
    description: 'Create a logo, colour palette and style guide for your brand.',
    keywords: 'brand identity design style package packaging graphic logo colours fonts',
    image: '/services/service-9.webp',
    included: [
      'Define your audience and agree on a visual direction.',
      'Develop your logo, colour palette and typography.',
      'Collect export files and a guide for consistent use.',
    ],
  },
  {
    id: 'store',
    slug: 'store',
    title: 'E-commerce setup',
    category: 'commerce',
    description: 'Open an online store with product listings, payments and shipping.',
    keywords: 'ecommerce shopify woocommerce online shop ecommerce setup store',
    image: '/services/service-10.webp',
    included: [
      'Choose a storefront platform and organise your product catalogue.',
      'Set up checkout, payment options and shipping rules.',
      'Test the buying journey with a sample order before launch.',
    ],
  },
]
