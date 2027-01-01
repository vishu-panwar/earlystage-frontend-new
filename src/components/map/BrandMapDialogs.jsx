import { Check, ChevronRight, ExternalLink, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  flattenText,
  fmtNum,
  MAP_LAYERS,
  MAP_SOURCES,
  RECOGNITION_KEYS,
  sliceByLayer,
} from '../../utils/brandMapHelpers'

export function BrandMapDialogs({
  dialog,
  onClose,
  region,
  district,
  local,
  layer,
  sorted,
  max,
  keyName,
  currentName,
  scopeRows,
  hasSamples,
  hideSamples,
  onPickLocation,
  onApplyFilters,
}) {
  const [query, setQuery] = useState('')
  const [metricChoice, setMetricChoice] = useState(layer)
  const [includeSamples, setIncludeSamples] = useState(!hideSamples)

  useEffect(() => {
    if (!dialog) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [dialog, onClose])

  if (!dialog) return null

  const title = (() => {
    if (dialog.type === 'sources') return 'About Brand Map'
    if (dialog.type === 'picker') {
      return region ? `Districts in ${region.name}` : 'States & union territories'
    }
    if (dialog.type === 'filters') {
      if (dialog.recOnly) return 'DPIIT recognition'
      return local ? 'Map filters' : 'Government data'
    }
    if (dialog.type === 'unassigned') return 'Unassigned locations'
    return ''
  })()

  const q = flattenText(query)
  const pickerMatches =
    dialog.type === 'picker'
      ? sorted.filter(({ r }) =>
          [
            r.name,
            r.code || '',
            r.kind === 'UT' ? 'union territory ut' : '',
            r.code === 'DH' ? 'dnh dd daman diu' : '',
            r.code === 'AN' ? 'a and n islands' : '',
          ].some((s) => flattenText(s).includes(q))
        )
      : []

  const filterRows =
    dialog.type === 'filters'
      ? local
        ? Object.keys(MAP_LAYERS)
            .filter((k) => !dialog.recOnly || k === 'all' || RECOGNITION_KEYS.includes(k))
            .map((k) => [k, MAP_LAYERS[k], sliceByLayer(scopeRows, k).length])
        : Object.entries(MAP_SOURCES).map(([k, src]) => [
            k,
            `${src.name} · ${src.date}`,
            region ? region[k] : src.total,
          ])
      : []

  return createPortal(
    <div
      className="es-bmap-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bm-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className={`es-bmap-dialog ${dialog.type === 'sources' ? 'is-wide' : ''}`}>
        <div className="bm-dialog-head">
          <h2 id="bm-dialog-title">{title}</h2>
          <button
            type="button"
            className="bm-dialog-close"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <div className="bm-dialog-body">
          {dialog.type === 'sources' && (
            <div className="atlas-notes">
              <h3>EarlyStage listings</h3>
              <p>
                Every listed brand page in the Brand Registry counts once. Drafts
                and unlisted pages are excluded. Each listed page contributes to
                its registered location. Sample listings are clearly tagged and
                can be excluded in Filters.
              </p>
              <p>
                Operating status and DPIIT recognition are separate from brand
                ownership verification. For live brands, DPIIT recognition is
                synced automatically when a brand declares its DPIIT number in
                its Brand Profile.
              </p>

              <h3>Government snapshots</h3>
              <p>
                <a
                  className="ref-link"
                  href={MAP_SOURCES.recognised.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lok Sabha question 1446, Annexure I{' '}
                  <ExternalLink size={14} aria-hidden="true" />
                </a>{' '}
                lists 2,40,092 DPIIT recognitions across all 36 states and union
                territories as of 30 June 2026.
              </p>
              <p>
                <a
                  className="ref-link"
                  href={MAP_SOURCES.closed.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ministry of Commerce and Industry, Annexure I{' '}
                  <ExternalLink size={14} aria-hidden="true" />
                </a>{' '}
                lists 6,385 recognised startups categorised as dissolved or struck
                off by the Ministry of Corporate Affairs as of 31 October 2025.
                Three UTs have no published figure in this table.
              </p>
              <p>
                Each map uses a dated state breakdown. A later{' '}
                <a
                  className="ref-link"
                  href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2241313"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  national update <ExternalLink size={14} aria-hidden="true" />
                </a>{' '}
                reported 6,789 closures as of 31 January 2026. A dash means data
                is unavailable.
              </p>

              <h3>Boundaries</h3>
              <p>
                Illustrative map adapted from{' '}
                <a
                  className="ref-link"
                  href="https://github.com/udit-001/india-maps-data"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  India Maps <ExternalLink size={14} aria-hidden="true" />
                </a>
                . District names and boundaries reflect an older dataset (724
                features) and may differ from current administrative divisions.
                Verify official boundaries before formal publication.
              </p>
            </div>
          )}

          {dialog.type === 'picker' && (
            <div>
              <label className="bm-find">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  placeholder={region ? 'Search districts' : 'Search state or UT'}
                  aria-label="Search locations"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <div className="bm-list-title">
                <span role="status">
                  {pickerMatches.length}{' '}
                  {pickerMatches.length === 1 ? 'location' : 'locations'}
                </span>
                <span>{keyName}</span>
              </div>
              <div className="bm-results">
                {pickerMatches.length === 0 ? (
                  <p className="bm-empty">No matching locations.</p>
                ) : (
                  pickerMatches.map((item, idx) => {
                    const selected = region && district === item.r.name
                    return (
                      <button
                        key={item.r.id || item.r.name}
                        type="button"
                        className="bm-row"
                        onClick={() => {
                          onClose()
                          onPickLocation(item.i)
                        }}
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
                          <Check size={16} aria-hidden="true" />
                        ) : (
                          <ChevronRight size={16} aria-hidden="true" />
                        )}
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {dialog.type === 'filters' && (
            <form
              className="bm-settings"
              onSubmit={(e) => {
                e.preventDefault()
                onApplyFilters({
                  metric: metricChoice,
                  hideSamples: !includeSamples,
                  recOnly: dialog.recOnly,
                  reset: false,
                })
              }}
            >
              <p>
                {currentName} ·{' '}
                {local ? 'EarlyStage brands' : 'Government reports'}
              </p>
              {filterRows.map(([key, label, count]) => (
                <label key={key} className="bm-choice">
                  <input
                    type="radio"
                    name="metric"
                    value={key}
                    checked={metricChoice === key}
                    onChange={() => setMetricChoice(key)}
                  />
                  <span>{label}</span>
                  <b>{fmtNum(count)}</b>
                </label>
              ))}
              {local && !dialog.recOnly && hasSamples && (
                <label className="bm-samples">
                  <input
                    type="checkbox"
                    checked={includeSamples}
                    onChange={(e) => setIncludeSamples(e.target.checked)}
                  />
                  Include sample data
                </label>
              )}
              <div className="bm-form-foot">
                <button
                  type="button"
                  className="bm-reset-btn"
                  onClick={() =>
                    onApplyFilters({
                      metric: local ? 'all' : 'recognised',
                      hideSamples: false,
                      recOnly: dialog.recOnly,
                      reset: true,
                    })
                  }
                >
                  Reset
                </button>
                <button type="submit" className="bm-apply-btn">
                  Apply
                </button>
              </div>
            </form>
          )}

          {dialog.type === 'unassigned' && (
            <p style={{ margin: 0, fontSize: 15.5, color: '#555c68', lineHeight: 1.55 }}>
              {fmtNum(dialog.count)}{' '}
              {dialog.count === 1 ? 'brand' : 'brands'} without a mapped state or
              union territory. These listings are counted in India’s total.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
