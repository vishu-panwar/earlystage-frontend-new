import {
  ArrowRight,
  Check,
  ChevronRight,
  Download,
  FileCheck2,
  Info,
  Landmark,
  MapPin,
  MousePointerClick,
  SlidersHorizontal,
  Store,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { registryApi } from '../api/registryApi'
import { BrandMapCanvas } from '../components/map/BrandMapCanvas'
import { BrandMapDialogs } from '../components/map/BrandMapDialogs'
import {
  exportMapCsv,
  fmtNum,
  MAP_LAYERS,
  MAP_SOURCES,
  RECOGNITION_KEYS,
  resolveRecord,
  sliceByLayer,
  STATUS_COLORS,
  UNASSIGNED_LABEL,
} from '../utils/brandMapHelpers'

function SwipeUnderline({ children }) {
  return (
    <span className="bm-swipe">
      {children}
      <svg aria-hidden="true" viewBox="0 0 220 20" preserveAspectRatio="none">
        <path
          d="M1 16.7C21 6 144 -3.4 207 4.4c6.2.8 10.6 2 12.3 3.7.35.4-.3.7-.8.62C163 .95 50.2 11.8 1.7 18.3.25 18.52-.53 17.5 1 16.7Z"
          fill="#ffc31a"
        />
      </svg>
    </span>
  )
}

function IndiaFlag() {
  return (
    <svg className="bm-flag" width="27" height="18" viewBox="0 0 27 18" aria-hidden="true">
      <rect width="27" height="18" fill="#fff" />
      <path fill="#ff912f" d="M0 0h27v6H0z" />
      <path fill="#159754" d="M0 12h27v6H0z" />
      <g transform="translate(13.5 9)" stroke="#173e9e" fill="none">
        <circle r="2.53" strokeWidth=".48" />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M0 -2.4V2.4"
            strokeWidth=".15"
            transform={`rotate(${i * 15})`}
          />
        ))}
      </g>
    </svg>
  )
}

export function BrandMapPage() {
  const frameRef = useRef(null)
  const [regions, setRegions] = useState([])
  const [rawRecords, setRawRecords] = useState([])
  const [hasPublished, setHasPublished] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [scope, setScope] = useState('listings')
  const [listingLayer, setListingLayer] = useState('all')
  const [govtLayer, setGovtLayer] = useState('recognised')
  const [regionId, setRegionId] = useState('')
  const [district, setDistrict] = useState('')
  const [hideSamples, setHideSamples] = useState(false)
  const [hoverIndex, setHoverIndex] = useState(-1)
  const [dialog, setDialog] = useState(null)

  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Brand Map | EarlyStage.in'
    return () => {
      document.title = prevTitle
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      fetch('/data/india-atlas.json').then((r) => {
        if (!r.ok) throw new Error('Could not load India map boundaries.')
        return r.json()
      }),
      registryApi.mapData(),
    ])
      .then(([atlasRegions, mapRes]) => {
        if (!active) return
        setRegions(atlasRegions)
        setRawRecords(mapRes.records || [])
        setHasPublished(Boolean(mapRes.hasPublished))
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err?.response?.data?.error ||
            err?.message ||
            'Could not load Brand Map data.'
        )
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const local = scope === 'listings'
  const layer = local ? listingLayer : govtLayer

  const derived = useMemo(() => {
    const resolved = rawRecords.map((r) => resolveRecord(r, regions))
    const hasSamples = resolved.some((r) => r.sample)
    const region = regions.find((r) => r.id === regionId) || null
    const allRows = resolved.filter((r) => !hideSamples || !r.sample)
    const stateRows = region
      ? allRows.filter((r) => r.region === region.name)
      : allRows
    const scopeRows =
      region && district
        ? stateRows.filter((r) => (r.district || UNASSIGNED_LABEL) === district)
        : stateRows
    const filtered = sliceByLayer(scopeRows, listingLayer)

    const field = region ? 'district' : 'region'
    const groups = new Map()
    for (const row of stateRows) {
      const name = row[field] || UNASSIGNED_LABEL
      if (!groups.has(name)) groups.set(name, [])
      groups.get(name).push(row)
    }

    const geo = region ? region.districts : regions
    const items = geo.map((r, i) => {
      const group = groups.get(r.name) || []
      const value = local
        ? sliceByLayer(group, layer).length
        : region
          ? null
          : r[layer]
      return { r, i, value, group }
    })

    if (local && groups.has(UNASSIGNED_LABEL)) {
      const group = groups.get(UNASSIGNED_LABEL)
      items.push({
        r: { name: UNASSIGNED_LABEL },
        group,
        i: geo.length,
        value: sliceByLayer(group, layer).length,
      })
    }

    const sorted = [...items].sort(
      (a, b) => (b.value ?? -1) - (a.value ?? -1) || a.r.name.localeCompare(b.r.name)
    )
    const max = sorted[0]?.value || 0
    return { hasSamples, region, stateRows, scopeRows, filtered, geo, items, sorted, max }
  }, [rawRecords, regions, regionId, district, hideSamples, listingLayer, layer, local])

  const { hasSamples, region, stateRows, scopeRows, filtered, geo, items, sorted, max } = derived

  const activeFilterCount =
    Number(local && listingLayer !== 'all') + Number(local && hideSamples)
  const currentName = district || region?.name || 'India'
  const keyName = local
    ? layer === 'all'
      ? 'Brands'
      : MAP_LAYERS[layer]
    : MAP_SOURCES[layer].name
  const sourceTag = local
    ? hasSamples && !hideSamples
      ? 'Sample data'
      : hasPublished
        ? 'Published + live'
        : 'Live data'
    : 'Govt. data'

  const scrollFrameIfNeeded = () => {
    const el = frameRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.top < 0 || rect.top > window.innerHeight * 0.55) {
      el.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  const locate = (nextRegionId = '', nextDistrict = '') => {
    setHoverIndex(-1)
    setRegionId(nextRegionId)
    setDistrict(nextDistrict)
    scrollFrameIfNeeded()
  }

  const handleSelectItem = (idx) => {
    const item = items[idx]
    if (!item) return
    if (region) {
      if (!local) {
        setScope('listings')
        setListingLayer('all')
      }
      locate(region.id, item.r.name === district ? '' : item.r.name)
    } else if (item.r.id) {
      locate(item.r.id, '')
    } else {
      setDialog({ type: 'unassigned', count: item.group.length })
    }
  }

  const handleApplyFilters = ({ metric, hideSamples: nextHide, recOnly, reset }) => {
    if (local) {
      setListingLayer(reset ? 'all' : metric)
      if (!recOnly && hasSamples) setHideSamples(reset ? false : nextHide)
      if (district === UNASSIGNED_LABEL) setDistrict('')
    } else {
      setGovtLayer(reset ? 'recognised' : metric)
    }
    setDialog(null)
  }

  const statusGroups = Object.keys(STATUS_COLORS).map((k) => ({
    key: k,
    count: sliceByLayer(scopeRows, k).length,
    color: STATUS_COLORS[k],
    label: k === 'unknown' ? 'Unknown' : MAP_LAYERS[k],
  }))
  const dpiitCount = scopeRows.filter((r) => r.recognition === 'Recognised').length
  const totalInScope = scopeRows.length
  const totalDisplay =
    layer === 'all'
      ? totalInScope === 1
        ? 'brand listed'
        : 'brands listed'
      : MAP_LAYERS[layer]

  const areaType = region
    ? district
      ? 'District'
      : region.kind === 'UT'
        ? 'Union territory'
        : 'State'
    : ''

  return (
    <div className="es-bmap anim-in">
      <div className="bm-head">
        <div>
          <h1 id="map-heading">
            Brand{' '}
            <span className="bm-blue">
              <SwipeUnderline>Map</SwipeUnderline>
            </span>
            <span className="bm-stop">.</span>
            <svg className="bm-flight" viewBox="0 0 174 69" fill="none" aria-hidden="true">
              <path
                d="M3 41C27 60 81 57 88 34C93 16 70 15 69 31C68 49 101 55 128 26"
                stroke="#3472f0"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeDasharray="5 7"
              />
              <g stroke="#1a50cb" strokeWidth="1.7" strokeLinejoin="round">
                <path d="M119 20L169 4L150 46L140 30Z" fill="#edf4ff" />
                <path d="M119 20L169 4L135 27Z" fill="#85b2ff" />
                <path d="M135 27L135 41L142 33L169 4Z" fill="#164be5" />
                <path d="M140 30L135 41L144 34" fill="#133ba2" />
                <path d="M169 4L140 30L150 46Z" fill="#4383fc" />
              </g>
            </svg>
          </h1>
          <p>
            {local
              ? 'Explore brands across India’s 28 states and 8 union territories.'
              : 'Explore official startup figures by state and union territory.'}
          </p>
        </div>

        <div className="bm-actions">
          <div className="bm-switch" role="group" aria-label="Data source">
            <button
              type="button"
              aria-pressed={local}
              onClick={() => {
                setScope('listings')
                setDistrict('')
                setHoverIndex(-1)
              }}
            >
              <Store size={18} strokeWidth={2} aria-hidden="true" />
              EarlyStage
            </button>
            <button
              type="button"
              aria-pressed={!local}
              onClick={() => {
                setScope('govt')
                setDistrict('')
                setHoverIndex(-1)
              }}
            >
              <Landmark size={18} strokeWidth={2} aria-hidden="true" />
              Govt. data
            </button>
          </div>
          <button
            type="button"
            className="bm-filter"
            aria-haspopup="dialog"
            onClick={() => setDialog({ type: 'filters', recOnly: false, key: Date.now() })}
          >
            <SlidersHorizontal size={17} strokeWidth={2} aria-hidden="true" />
            {local ? 'Filters' : 'Metric'}
            {activeFilterCount > 0 && <b>{activeFilterCount}</b>}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bm-loading-card">Loading India Brand Map…</div>
      ) : error ? (
        <div className="bm-error-card">
          <p style={{ margin: 0, fontWeight: 600 }}>{error}</p>
        </div>
      ) : (
        <>
          <section className="at-frame" ref={frameRef} aria-labelledby="map-heading">
            <BrandMapCanvas
              region={region}
              district={district}
              local={local}
              layer={layer}
              geo={geo}
              items={items}
              max={max}
              keyName={keyName}
              hoverIndex={hoverIndex}
              onHover={setHoverIndex}
              onLeave={() => setHoverIndex(-1)}
              onSelect={handleSelectItem}
              onBack={() => locate(district ? region.id : '', '')}
              onOpenSearch={() => setDialog({ type: 'picker', key: Date.now() })}
            />

            <aside className="bm-panel" aria-labelledby="bm-area">
              <div className={`bm-area ${currentName.length > 21 ? 'bm-long' : ''}`}>
                {!region ? (
                  <IndiaFlag />
                ) : (
                  <MapPin size={23} strokeWidth={2} aria-hidden="true" />
                )}
                <h2 id="bm-area">{currentName}</h2>
                <button
                  type="button"
                  className="bm-tag"
                  onClick={() => setDialog({ type: 'sources' })}
                >
                  {sourceTag}
                </button>
              </div>
              {region && (
                <div className="bm-kind">
                  {areaType} · {district ? region.name : 'India'}
                </div>
              )}

              {local ? (
                <>
                  <div className="bm-total">
                    <b>{fmtNum(filtered.length)}</b>
                    <span>{totalDisplay}</span>
                    {layer !== 'all' && (
                      <button
                        type="button"
                        className="bm-remove"
                        aria-label="Clear metric filter"
                        onClick={() => setListingLayer('all')}
                      >
                        <X size={13} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="bm-progress" aria-hidden="true">
                    {statusGroups
                      .filter((g) => g.count > 0)
                      .map((g) => (
                        <i
                          key={g.key}
                          style={{ flex: g.count, background: g.color }}
                        />
                      ))}
                  </div>

                  <div
                    className="bm-status"
                    role="group"
                    aria-label="Filter map by operating status"
                  >
                    {statusGroups.map((g) => (
                      <button
                        key={g.key}
                        type="button"
                        aria-pressed={g.key === layer}
                        onClick={() =>
                          setListingLayer((prev) => (prev === g.key ? 'all' : g.key))
                        }
                      >
                        <span>
                          <i style={{ background: g.color }} />
                          {g.label}
                        </span>
                        <b>{fmtNum(g.count)}</b>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="bm-rec"
                    aria-haspopup="dialog"
                    onClick={() =>
                      setDialog({
                        type: 'filters',
                        recOnly: true,
                        key: Date.now(),
                      })
                    }
                  >
                    <FileCheck2 size={19} strokeWidth={2} aria-hidden="true" />
                    <span>DPIIT recognised</span>
                    <b>
                      {fmtNum(dpiitCount)} <small>of {fmtNum(totalInScope)}</small>
                    </b>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <div className="bm-official">
                    {Object.entries(MAP_SOURCES).map(([key, src]) => {
                      const val = region ? region[key] : src.total
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={layer === key}
                          onClick={() => setGovtLayer(key)}
                        >
                          <span>
                            {src.name}
                            <small>
                              {val == null ? 'No figure provided' : src.date}
                            </small>
                          </span>
                          <b>{fmtNum(val)}</b>
                        </button>
                      )
                    })}
                  </div>
                  <p className="bm-limits">
                    These reports cover DPIIT recognitions and closures. Active
                    and unrecognised totals are unavailable.
                  </p>
                </>
              )}

              {!local && region ? (
                <div className="bm-local-info">
                  <h3>EarlyStage in {region.name}</h3>
                  <p>
                    {fmtNum(stateRows.length)}{' '}
                    {stateRows.length === 1 ? 'brand' : 'brands'} listed. District
                    counts are available for EarlyStage listings.
                  </p>
                  <button
                    type="button"
                    className="bm-full"
                    onClick={() => {
                      setScope('listings')
                      setDistrict('')
                    }}
                  >
                    <MapPin size={16} aria-hidden="true" />
                    Explore districts <ArrowRight size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="bm-full"
                    onClick={() => locate('', '')}
                  >
                    Compare states &amp; UTs{' '}
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="bm-list">
                  <div className="bm-list-title">
                    <h3>{region ? 'Districts' : 'States & UTs'}</h3>
                    <span>{keyName}</span>
                  </div>
                  <div className="bm-rows">
                    {sorted.slice(0, 5).map((item, idx) => {
                      const selected = region && district === item.r.name
                      return (
                        <button
                          key={item.r.id || item.r.name}
                          type="button"
                          className={`bm-row ${selected ? 'bm-selected' : ''} ${hoverIndex === item.i ? 'hovered' : ''}`}
                          aria-current={selected ? 'true' : undefined}
                          onMouseEnter={() => setHoverIndex(item.i)}
                          onMouseLeave={() => setHoverIndex(-1)}
                          onClick={() => handleSelectItem(item.i)}
                        >
                          <span className="bm-ord">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <strong>
                            {item.r.name}
                            {item.r.kind === 'UT' && <small>UT</small>}
                          </strong>
                          <span className="bm-track">
                            <i
                              style={{
                                width: `${(100 * (item.value || 0)) / (max || 1)}%`,
                              }}
                            />
                          </span>
                          <b>{fmtNum(item.value)}</b>
                          {selected ? (
                            <Check size={16} strokeWidth={2} aria-hidden="true" />
                          ) : (
                            <ChevronRight
                              size={16}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                  {sorted.length > 5 && (
                    <button
                      type="button"
                      className="bm-full"
                      aria-haspopup="dialog"
                      onClick={() => setDialog({ type: 'picker', key: Date.now() })}
                    >
                      View all {fmtNum(sorted.length)}{' '}
                      {region ? 'districts' : 'states & UTs'}{' '}
                      <ArrowRight size={17} strokeWidth={2.25} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </aside>
          </section>

          <div className="bm-caption">
            <span>
              <MousePointerClick size={16} strokeWidth={1.9} aria-hidden="true" />
              <span className="bm-desktop">
                {region && !local
                  ? 'Select a district to view EarlyStage data.'
                  : region
                    ? 'Hover for counts or click a district to select it.'
                    : 'Hover for counts or click a state or UT to see its districts.'}
              </span>
              <span className="bm-touch">
                {region && !local
                  ? 'Tap a district for EarlyStage data.'
                  : region
                    ? 'Tap a district to see its counts.'
                    : 'Tap a state or UT to explore its districts.'}
              </span>
            </span>
            <div>
              <button
                type="button"
                onClick={() => setDialog({ type: 'sources' })}
              >
                <Info size={16} aria-hidden="true" />
                Data sources
              </button>
              <button
                type="button"
                onClick={() =>
                  exportMapCsv({
                    local,
                    hasPublished,
                    hideSamples,
                    region,
                    district,
                    layer,
                    sorted,
                    regions,
                    scope,
                  })
                }
              >
                <Download size={16} strokeWidth={2} aria-hidden="true" />
                Export CSV
              </button>
            </div>
          </div>

          <span className="bm-sr" role="status">
            {currentName} ·{' '}
            {local
              ? `${fmtNum(filtered.length)} ${filtered.length === 1 ? 'brand' : 'brands'}`
              : fmtNum(region ? region[layer] : MAP_SOURCES[layer].total)}{' '}
            · {keyName}
          </span>

          <BrandMapDialogs
            key={dialog?.key || dialog?.type || 'closed'}
            dialog={dialog}
            onClose={() => setDialog(null)}
            region={region}
            district={district}
            local={local}
            layer={dialog?.recOnly && !RECOGNITION_KEYS.includes(layer) ? 'all' : layer}
            sorted={sorted}
            max={max}
            keyName={keyName}
            currentName={currentName}
            scopeRows={scopeRows}
            hasSamples={hasSamples}
            hideSamples={hideSamples}
            onPickLocation={handleSelectItem}
            onApplyFilters={handleApplyFilters}
          />
        </>
      )}
    </div>
  )
}
