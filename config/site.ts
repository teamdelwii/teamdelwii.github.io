/**
 * DELWii — all copy, contacts, packages and agreement terms live here.
 * Edit this file to change content; components only read from it.
 */

export const brand = {
  name: 'DELWii',
  tagline: 'Creative Thinking. Strategic Growth.',
  location: 'Gonda, Uttar Pradesh, India',
  central: "DELWii doesn't just market businesses. It builds their growth.",
}

/** Contact details taken from the DELWii client onboarding form. */
export const contact = {
  whatsapp: '919305983085',
  email: 'dhairyapratap97@gmail.com',
  instagram: 'https://www.instagram.com/delwii.in/',
  agreementPdf: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/docs/delwii-terms-and-conditions.pdf`,
}

export const intro = {
  title: 'WE ARE DELWii.',
  body: 'We are a digital marketing agency helping local businesses transform into recognizable brands.',
  pillars: ['STRATEGY.', 'CREATIVITY.', 'GROWTH.'],
}

/* ───────────────────────── GONDA MAP ───────────────────────── */

/**
 * Real places, coordinates from OpenStreetMap (Overpass API, queried 2026-11-29).
 * Do not add places without verifying them against map data.
 */
export const gondaPlaces = [
  { id: 'centre', name: 'Gonda', note: 'City centre', lng: 81.96197, lat: 27.13348, at: 0.14 },
  { id: 'mande', name: 'Mande Tal', note: 'Lake', lng: 81.96006, lat: 27.13927, at: 0.32 },
  { id: 'hospital', name: 'District Hospital', note: 'Civil hospital area', lng: 81.96765, lat: 27.14033, at: 0.48 },
  { id: 'junction', name: 'Gonda Junction', note: 'Railway station', lng: 81.97738, lat: 27.15457, at: 0.64 },
  { id: 'kachahri', name: 'Gonda Kachahri', note: 'Railway station', lng: 81.93415, lat: 27.14027, at: 0.8 },
] as const

/** Scroll-driven camera journey (p = section progress). */
export const mapCamera = [
  { p: 0.0, lng: 81.965, lat: 27.12, zoom: 8.6, pitch: 0, bearing: 0 },
  { p: 0.14, lng: 81.962, lat: 27.1345, zoom: 12.6, pitch: 30, bearing: -12 },
  { p: 0.32, lng: 81.9601, lat: 27.1393, zoom: 15.4, pitch: 58, bearing: 18 },
  { p: 0.48, lng: 81.9676, lat: 27.1403, zoom: 15.8, pitch: 62, bearing: 64 },
  { p: 0.64, lng: 81.9774, lat: 27.1546, zoom: 15.6, pitch: 60, bearing: 112 },
  { p: 0.8, lng: 81.9534, lat: 27.1443, zoom: 13.4, pitch: 48, bearing: 168 },
  { p: 1.0, lng: 81.9585, lat: 27.1405, zoom: 13.9, pitch: 56, bearing: 210 },
] as const

export const mapCopy = {
  heading: ['YOUR CITY.', 'YOUR BUSINESS.', 'OUR PLAYGROUND.'],
  support: "Every business has a place in Gonda's growing market.",
  choose: 'CHOOSE YOUR BUSINESS CATEGORY',
}

export const categories = [
  { id: 'salon', label: 'SALONS & BEAUTY', message: "Let's turn your salon into a recognizable local brand." },
  { id: 'restaurant', label: 'RESTAURANTS & CAFES', message: "Let's make your food the talk of the city." },
  { id: 'gym', label: 'GYMS & FITNESS', message: "Let's turn attention into memberships." },
  { id: 'fashion', label: 'CLOTHING & FASHION', message: "Let's make your collections the ones people talk about." },
  { id: 'jewellery', label: 'JEWELLERY STORES', message: "Let's make your store the first name people trust." },
  { id: 'retail', label: 'RETAIL & SHOWROOMS', message: "Let's give people a reason to walk into your showroom." },
  { id: 'clinic', label: 'CLINICS & HEALTHCARE', message: "Let's build trust before the first appointment." },
  { id: 'education', label: 'EDUCATION & COACHING', message: "Let's make your institute the name parents and students know." },
  { id: 'realestate', label: 'REAL ESTATE', message: "Let's put your projects in front of the right buyers." },
  { id: 'hotel', label: 'HOTELS & HOSPITALITY', message: "Let's make your property the place guests choose first." },
  { id: 'professional', label: 'PROFESSIONAL SERVICES', message: "Let's turn your expertise into a recognizable name." },
  { id: 'auto', label: 'AUTOMOBILE & SERVICES', message: "Let's make your showroom and service the city's first choice." },
  { id: 'other', label: 'OTHER BUSINESSES', message: "Every business can become a brand. Let's build yours." },
] as const

export type CategoryId = (typeof categories)[number]['id']

/* ───────────────────────── PROCESS ───────────────────────── */

export const processCopy = {
  heading: 'HOW DOES IT ACTUALLY WORK?',
  support: 'Behind every successful brand is a process.',
}

export const processStages = [
  { title: 'BUSINESS UNDERSTANDING', body: 'We understand the business, its services, audience and goals.' },
  { title: 'MARKET RESEARCH', body: 'We research the business niche, competitors, audience behaviour and content opportunities.' },
  { title: 'STRATEGY DEVELOPMENT', body: 'We develop a content and marketing strategy according to the business.' },
  { title: 'CREATIVE EXECUTION', body: 'We prepare concepts, scripts, shoot plans and creative direction.' },
  { title: 'CONTENT PRODUCTION', body: 'We shoot, edit and produce premium short-form videos.' },
  { title: 'PUBLISHING & OPTIMIZATION', body: 'We manage uploads, captions, scheduling, content calendars and performance tracking.' },
]

export const transformationFinal = ['FROM A BUSINESS TO A BRAND.', "THAT'S THE DELWii PROCESS."]

/* ───────────────────────── SERVICES ───────────────────────── */

export const services = [
  { id: 'social', title: 'SOCIAL MEDIA MANAGEMENT', body: 'Your page, run end to end — content calendar, captions, publishing and consistency, month after month.' },
  { id: 'performance', title: 'PERFORMANCE MARKETING', body: 'Meta ad campaigns planned around your goals and budget. Ad spend is billed separately and only with your approval.' },
  { id: 'video', title: 'CREATIVE VIDEO PRODUCTION', body: 'Concepts, scripts, on-site shoots and premium short-form editing built for reels.' },
  { id: 'brand', title: 'BRAND STRATEGY', body: 'Positioning, tone and visual identity so people remember who you are — not just what you sell.' },
  { id: 'web', title: 'WEBSITE DEVELOPMENT', body: 'Fast, clean websites that give your business a credible home online.' },
  { id: 'content', title: 'CONTENT STRATEGY', body: 'Research-led content plans: what to post, why, and when — before a single frame is shot.' },
] as const

export const approach = {
  heading: ['NOT JUST CONTENT.', 'A COMPLETE GROWTH PROCESS.'],
  principles: ['RESEARCH BEFORE CREATIVITY.', 'STRATEGY BEFORE EXECUTION.', 'QUALITY BEFORE QUANTITY.', 'CONSISTENCY BEFORE SHORTCUTS.'],
}

/* ───────────────────────── PACKAGES ───────────────────────── */

/** Editing quality is identical across packages — they differ only in reel count. */
export const packages = [
  { id: 'p1', label: 'PACKAGE 01', reels: 6, price: '₹8,500', body: 'Professional content and consistent editing quality.' },
  { id: 'p2', label: 'PACKAGE 02', reels: 10, price: '₹11,999', body: 'More content to build a stronger social presence.' },
  { id: 'p3', label: 'PACKAGE 03', reels: 15, price: '₹17,999', body: 'Maximum monthly reel volume for consistent visibility.' },
] as const


export const packageNote = 'Editing quality is the same across all three packages. Packages differ only in the number of reels included.'

/**
 * Terms — wording follows the DELWii Terms & Conditions agreement
 * (public/docs/delwii-terms-and-conditions.pdf). Keep in sync with the PDF.
 */
export const terms = [
  {
    title: 'PAYMENT TERMS',
    items: [
      ['50% Advance', 'A 50% advance payment is required before the team takes over or begins managing the client’s social media page.'],
      ['Remaining 50%', 'The remaining 50% payment becomes due once 50% of the videos included in the selected package have been uploaded to the page, in accordance with the agreed plan.'],
      ['Additional services', 'Meta (Facebook/Instagram) advertising spend and campaign-related charges are not included in the package fee. Influencer promotions, creator fees, and related collaboration expenses will also be charged separately, subject to the client’s approval.'],
    ],
  },
  {
    title: 'GENERAL TERMS & CONDITIONS',
    items: [
      ['Content strategy and scripts', 'Every reel script and content concept is developed after research and according to the agreed marketing strategy. Delwii’s team will lead the creative direction to maintain consistency and focus on the campaign objectives. Any requested changes must be communicated clearly and in a timely manner; changes outside the agreed scope may involve additional charges or revised timelines.'],
      ['Content scheduling', 'The content calendar, posting dates, and publishing schedule will be planned and managed by our team, based on the selected package and campaign requirements.'],
      ['Monthly visits', 'The package includes a maximum of two on-site visits per month. Any additional visit, if required, will be chargeable separately.'],
      ['Shooting date confirmation', 'Once a shoot date has been mutually confirmed, the client is expected to ensure availability and readiness. If the client postpones or cancels the confirmed shoot date, one reel/video will be deducted from the package allocation. Any exception will be at the discretion of the team.'],
      ['Page and creative management', 'The social media page will be managed by our team. Content selection, editing style, captions, posting approach, and creative decisions will be made by the team in line with the agreed strategy and lead-generation objectives.'],
      ['Communication and scope', 'The client must provide accurate information, approvals, access, and cooperation on time. Delays or issues arising from misuse of the service, unclear or contradictory communication, delayed responses, or sudden requests outside the agreed scope will not be the responsibility of Delwii and may affect delivery timelines or require additional charges.'],
      ['Client approvals', 'The client is responsible for checking the accuracy of business details, prices, offers, contact information, and claims shared with the team before publication. Approval or confirmation from the client will be treated as permission to proceed.'],
    ],
  },
  {
    title: 'PERFORMANCE CONDITIONS',
    items: [
      ['No guaranteed results', 'Social media performance and lead generation depend on several factors, including the service/product, pricing, market demand, competition, audience response, client follow-up, and advertising budget. Therefore, a fixed number of leads, sales, reach, or conversions cannot be guaranteed.'],
      ['Performance targets', 'Skip rate: 51% or below. Share rate: at least 1%. Average watch time: at least 50%. These are performance targets, not guaranteed results.'],
    ],
  },
  {
    title: 'ADDITIONAL CONDITIONS FOR RESTAURANTS',
    items: [
      ['Meal for on-camera model', 'If a model is shown eating or tasting food in the content, the restaurant must provide the required meal/items for the shoot.'],
      ['Food bill', 'The cost of food used or ordered for the shoot will be treated as a marketing/production expense and must be borne by the restaurant. It is not included in Delwii’s service fee.'],
      ['Refund or return instructions', 'If any food item is expected to be returned, refunded, or otherwise excluded from the restaurant’s final bill after the shoot, the restaurant must communicate this clearly in writing before the shoot. If no written instruction is provided in advance, Delwii will not be responsible for any later refund, return, or billing dispute.'],
    ],
  },
  {
    title: 'ACCEPTANCE OF TERMS',
    items: [
      ['Acceptance', 'By making the advance payment and confirming the service, the client acknowledges that they have read, understood, and agreed to the terms stated above. Any changes to these terms must be mutually agreed upon in writing.'],
    ],
  },
] as const

/* ───────────── PERFORMANCE MARKETING ───────────── */

export const performancePackages = [
  {
    id: 'pf1',
    label: 'PACKAGE 01',
    name: 'STARTER GROWTH',
    price: '₹40,000',
    features: ['8 Promotional Reels', 'Social Media Management', 'Meta Ads Management', 'Google Ads Management', 'Content Strategy', '2 Business Visits / Month', 'Campaign Optimization & Reporting'],
  },
  {
    id: 'pf2',
    label: 'PACKAGE 02',
    name: 'BUSINESS GROWTH',
    price: '₹60,000',
    features: ['15 Promotional Reels', 'Social Media Management', 'Meta Ads Management', 'Google Ads Management', 'Advanced Content Strategy', '2 Business Visits / Month', 'Campaign Optimization & Reporting'],
  },
  {
    id: 'pf3',
    label: 'PACKAGE 03',
    name: 'ULTIMATE DOMINATION',
    price: '₹1,50,000',
    features: ['30 Promotional Reels', 'Social Media Management', 'Meta Ads Management', 'Google Ads Management', 'Advanced Content Strategy', '2 Business Visits / Month', 'Campaign Optimization & Reporting'],
  },
] as const

export const performancePromise = ['CONFIRM LEADS EVERY MONTH', 'CONFIRM FAME IN WHOLE CITY']

export const performanceTerms = [
  '50% advance payment is mandatory.',
  'Remaining 50% payment after completion of half the videos.',
  'Advertising budget (Meta & Google Ads spend) is separate from package fees.',
  'Client must provide necessary account access and cooperation.',
  'If a client postpones a scheduled shoot, one reel will be deducted.',
  'Additional services and requirements will be charged separately.',
  'For restaurant clients, model meals and food bills will be paid by the client.',
  'All campaigns are subject to platform policies and market conditions.',
]

/* ───────────── VIDEO EDITING (same prices as the Digital Gonard site) ───────────── */

export const editingPackages = [
  {
    id: 'e1',
    label: 'VIDEO EDITING',
    name: 'WITH DELWii WATERMARK',
    price: '₹500',
    period: '/ VIDEO',
    features: ['Best professional editing', 'AI clips & B-rolls', 'Motion graphics & animations', 'SFX, music & captions', 'Delwii watermark in the corner'],
  },
  {
    id: 'e2',
    label: 'VIDEO EDITING',
    name: 'NO WATERMARK',
    price: '₹700',
    period: '/ VIDEO',
    features: ['Best professional editing', 'AI clips & B-rolls', 'Motion graphics & animations', 'SFX, music & captions', 'No watermark'],
  },
] as const

export const editingBadge = 'DELIVERED IN 15 HOURS'
export const editingNote = "15-hour delivery guaranteed on every edit — if we are late, you don't pay."

export const planGroups = [
  { id: 'digital', label: 'DIGITAL MARKETING', short: 'Digital' },
  { id: 'performance', label: 'PERFORMANCE MARKETING', short: 'Performance' },
  { id: 'editing', label: 'VIDEO EDITING', short: 'Editing' },
] as const
export type PlanGroupId = (typeof planGroups)[number]['id']

export type PackageId = (typeof packages)[number]['id'] | (typeof performancePackages)[number]['id'] | (typeof editingPackages)[number]['id']

/** Human-readable summary of any package, for the summary bar and the enquiry message. */
export function describePackage(id: PackageId | null) {
  if (!id) return null
  const d = packages.find((p) => p.id === id)
  if (d) return { group: 'digital' as PlanGroupId, title: `${d.label} · ${d.reels} premium reels`, price: `${d.price} / month` }
  const p = performancePackages.find((x) => x.id === id)
  if (p) return { group: 'performance' as PlanGroupId, title: `${p.name}`, price: `${p.price} / month` }
  const e = editingPackages.find((x) => x.id === id)
  if (e) return { group: 'editing' as PlanGroupId, title: `Video editing · ${e.name.toLowerCase()}`, price: `${e.price} / video` }
  return null
}

/* ───────────── HOW IT WORKS (each step plays a short clip of the 3D film) ───────────── */

export const howCopy = {
  eyebrow: 'How it works',
  heading: 'FROM A BUSINESS TO A BRAND.',
  support: 'Ten steps. One process. Watch each one as you read it.',
}

/** `clip` = [start, end] of the 3D film for this step. */
export const howSteps = [
  { title: 'Understand the business', body: 'We visit, listen and learn what you sell, who buys it and what you want to grow.', clip: [0.0, 0.095] },
  { title: 'Build the digital identity', body: 'A clean, professional profile: logo, bio, contact and a consistent look.', clip: [0.105, 0.19] },
  { title: 'Research the market', body: 'Competitors, audience behaviour, content opportunities and your positioning.', clip: [0.235, 0.3] },
  { title: 'Plan the strategy', body: 'Content ideas and a monthly calendar built around your goals.', clip: [0.32, 0.395] },
  { title: 'Write the scripts', body: 'Every reel gets a hook, a story and a clear call to action.', clip: [0.405, 0.49] },
  { title: 'Shoot professionally', body: 'Camera, lighting and direction on location — your business at its best.', clip: [0.5, 0.595] },
  { title: 'Edit premium reels', body: 'Tight cuts, colour grading, sound design and captions in 9:16.', clip: [0.61, 0.69] },
  { title: 'Publish on schedule', body: 'Uploads, captions and timing handled by our team.', clip: [0.7, 0.79] },
  { title: 'Track and optimise', body: 'Reach, engagement, shares, watch time and audience response — reviewed every month.', clip: [0.8, 0.875] },
  { title: 'Grow into a brand', body: 'A recognisable name with a real digital presence. That’s the DELWii process.', clip: [0.88, 0.97] },
] as const

/* ───────────── INDUSTRIES (3D tools per business type) ───────────── */

export const industriesCopy = {
  eyebrow: 'Who we work with',
  heading: 'BUILT FOR YOUR BUSINESS.',
  support: 'Pick your business — we plan content around how your customers actually buy.',
}

export const finalCta = {
  lines: ['YOUR BUSINESS HAS POTENTIAL.', "LET'S TURN IT INTO GROWTH."],
  button: "LET'S BUILD SOMETHING BIG.",
}

export const footerLinks = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Our Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
  { label: 'Instagram', href: contact.instagram, external: true },
]
