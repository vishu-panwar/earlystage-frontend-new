export const MAP_SOURCES = {
  recognised: {
    name: 'DPIIT recognised',
    date: '30 Jun 2026',
    total: 240092,
    link: 'https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU1446_N4i3CT.pdf',
  },
  closed: {
    name: 'MCA closed',
    date: '31 Oct 2025',
    total: 6385,
    link: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2197662',
  },
}

export const MAP_LAYERS = {
  all: 'All listings',
  active: 'Active',
  closed: 'Closed',
  unknown: 'Status unknown',
  recognised: 'DPIIT recognised',
  no: 'Not recognised',
  pending: 'DPIIT pending',
  other: 'DPIIT unknown',
}

export const RECOGNITION_VALUES = [
  'Recognised',
  'Not recognised',
  'Pending',
  'Unknown',
]

export const RECOGNITION_KEYS = ['recognised', 'no', 'pending', 'other']

export const STATUS_OPTIONS = ['Active', 'Closed', 'Unknown']

export const STATUS_COLORS = {
  active: '#17ab7f',
  closed: '#f26b60',
  unknown: '#c3ccdc',
}

export const TONE_SCALE = ['#ccddf4', '#a1c3fb', '#719ff7', '#407df5', '#164ed5']
export const MISSING_COLOR = '#e2e5ec'
export const UNASSIGNED_LABEL = 'Unassigned'

export const SMALL_AREA_CALLOUTS = {
  CH: [55, 117, 'Chandigarh'],
  DL: [300, 131, 'Delhi'],
  GA: [53, 455, 'Goa'],
  DH: [38, 378, 'DNH & DD'],
  PY: [321, 563, 'Puducherry'],
  LD: [64, 584, 'Lakshadweep'],
  AN: [525, 444, 'A & N Islands'],
  SK: [439, 158, 'Sikkim'],
}

const DISTRICT_ALIASES = {
  bengaluru: 'Bengaluru Urban',
  bangalore: 'Bengaluru Urban',
  'new delhi': 'Delhi',
  chikmagalur: 'Chikkamagaluru',
  gurgaon: 'Gurugram',
  bombay: 'Mumbai',
  madras: 'Chennai',
}

export function fmtNum(n) {
  return n == null ? '—' : Number(n).toLocaleString('en-IN')
}

export function flattenText(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replaceAll('&', 'and')
    .replace(/\s+/g, ' ')
}

export function getScaleColor(v, max) {
  if (v == null) return MISSING_COLOR
  if (!v) return TONE_SCALE[0]
  if (max <= 3) return TONE_SCALE[Math.max(1, Math.round((v * 4) / max))]
  return TONE_SCALE[Math.max(1, Math.ceil(4 * Math.sqrt(v / max)))]
}

export function getRecognitionKey(rec) {
  const idx = RECOGNITION_VALUES.indexOf(rec.recognition)
  return RECOGNITION_KEYS[idx >= 0 ? idx : 3]
}

export function matchesLayer(rec, key) {
  if (key === 'all') return true
  return rec.status.toLowerCase() === key || getRecognitionKey(rec) === key
}

export function sliceByLayer(rows, key) {
  return rows.filter((row) => matchesLayer(row, key))
}

export function resolveRecord(raw, regions) {
  const parts = String(raw.city || '')
    .split(',')
    .map(flattenText)
  const regionQuery = flattenText(raw.region || parts[parts.length - 1])
  const region = regions.find((r) => flattenText(r.name) === regionQuery)

  const target =
    raw.district != null
      ? raw.district
      : DISTRICT_ALIASES[parts[0]] || parts[0]
  const dist = region?.districts?.find(
    (d) => flattenText(d.name) === flattenText(target)
  )

  return {
    id: raw.id,
    slug: raw.slug,
    sample: Boolean(raw.sample),
    region: region?.name || '',
    district: dist?.name || '',
    status: STATUS_OPTIONS.includes(raw.operatingStatus)
      ? raw.operatingStatus
      : 'Unknown',
    recognition: RECOGNITION_VALUES.includes(raw.recognition)
      ? raw.recognition
      : 'Unknown',
  }
}

export function exportMapCsv({
  local,
  hasPublished,
  hideSamples,
  region,
  district,
  layer,
  sorted,
  regions,
  scope,
}) {
  let header
  let body
  if (local) {
    const label = hasPublished
      ? 'published and sample'
      : hideSamples
        ? 'published'
        : 'sample and published'
    header = [
      `EarlyStage ${label}`,
      'Area',
      'Filter',
      'Matching listings',
      'Total',
      'Active',
      'Closed',
      'Status unknown',
      'DPIIT recognised',
      'Not recognised',
      'Pending',
      'DPIIT unknown',
    ]
    body = sorted
      .filter(({ r }) => !district || district === r.name)
      .map(({ r, group, value }) => [
        region?.name || 'India',
        r.name,
        MAP_LAYERS[layer],
        value,
        ...Object.keys(MAP_LAYERS).map((k) => sliceByLayer(group, k).length),
      ])
  } else {
    header = ['Area', 'DPIIT recognised 2026-06-30', 'MCA closed 2025-10-31']
    body = (region ? [region] : regions).map((r) => [
      r.name,
      r.recognised,
      r.closed,
    ])
  }

  const csv = [header, ...body]
    .map((row) =>
      row
        .map((x) => {
          const s = String(x ?? '')
          const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
          return `"${safe.replaceAll('"', '""')}"`
        })
        .join(',')
    )
    .join('\r\n')

  const href = URL.createObjectURL(
    new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
  )
  const a = document.createElement('a')
  a.download = `earlystage-${scope}-${region?.code || 'india'}.csv`
  a.href = href
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 30000)
}
