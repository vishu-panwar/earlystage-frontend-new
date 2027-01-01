export const REGISTRY_CATEGORIES = [
  'Beauty & care',
  'Food & drink',
  'Home & living',
  'Fashion',
  'Tech',
  'Accessories',
  'Other',
]

export const BUSINESS_MODELS = [
  'D2C & retail',
  'Direct to consumer',
  'Retail',
  'Wholesale',
  'B2B',
  'Marketplace',
  'Services',
  'Other',
]

export const TEAM_SIZES = [
  'Solo founder',
  '2–10 people',
  '11–25 people',
  '26–50 people',
  '51–100 people',
  '100+ people',
]

export const SHIPPING_OPTIONS = [
  'All India',
  'International',
  'Local delivery',
  'Selected states',
  'Digital only',
  'Not applicable',
]

export function emptyBrand() {
  return {
    id: '',
    name: '',
    slug: '',
    category: '',
    city: '',
    bio: '',
    story: '',
    founder: '',
    role: 'Founder',
    portrait: '',
    year: '',
    model: '',
    team: '',
    shipping: '',
    range: '',
    website: '',
    email: '',
    instagram: '',
    linkedin: '',
    links: [],
    logo: '',
    cover: '',
    thumbnail: '',
    coverText: false,
    products: [],
    gallery: [],
    kit: null,
    listed: true,
    isDraft: false,
    enquiries: true,
    partnerships: true,
    showReviews: true,
    followers: 0,
    verified: false,
  }
}

export function slugifyBrand(s = '') {
  return String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 50)
    .replace(/^-|-$/g, '')
}

export function formatINR(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}

export function compactFollowers(n) {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(
    Number(n || 0)
  )
}

export function safeBrandUrl(value) {
  const raw = String(value || '').trim()
  if (!raw || /[\s\\]/.test(raw)) return ''
  try {
    const url = new URL(/^[a-z]+:/i.test(raw) ? raw : `https://${raw}`)
    return ['https:', 'http:'].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      url.hostname.includes('.')
      ? url.href
      : ''
  } catch {
    return ''
  }
}

export function resolveBrandLink(brand, key) {
  const value = brand?.[key]
  if (!value) return ''
  if (key === 'email') return ''
  if (key === 'instagram' && !value.includes('/')) {
    return safeBrandUrl(`https://instagram.com/${encodeURIComponent(value.replace(/^@/, ''))}`)
  }
  if (key === 'linkedin' && value.startsWith('/')) {
    return safeBrandUrl(`https://linkedin.com${value}`)
  }
  return safeBrandUrl(value)
}

export function isSampleEmail(email = '') {
  return String(email).endsWith('.example') || email === 'hello@kalyanbotanicals.in'
}

export async function compressImageToWebp(file) {
  if (!file || file.size > 10 * 1024 * 1024) {
    throw new Error('Choose an image smaller than 10 MB.')
  }
  if (!['image/jpeg', 'image/webp', 'image/png'].includes(file.type)) {
    throw new Error('Use a JPG, PNG, or WebP photo.')
  }
  const pic = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(pic.width, pic.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(pic.width * scale))
  canvas.height = Math.max(1, Math.round(pic.height * scale))
  canvas.getContext('2d').drawImage(pic, 0, 0, canvas.width, canvas.height)
  pic.close()
  return canvas.toDataURL('image/webp', 0.86)
}

export async function readPdfAsDataUrl(file) {
  if (!file || file.size > 5 * 1024 * 1024) {
    throw new Error('Choose a PDF smaller than 5 MB.')
  }
  const header = await file.slice(0, 5).text()
  if (header !== '%PDF-') {
    throw new Error('Choose a valid PDF file.')
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Could not read the PDF file.'))
    reader.readAsDataURL(file)
  })
}
