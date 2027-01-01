import { ArrowLeft, Expand, Minus, Plus, Search } from 'lucide-react'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  fmtNum,
  getScaleColor,
  MAP_LAYERS,
  MAP_SOURCES,
  MISSING_COLOR,
  sliceByLayer,
  SMALL_AREA_CALLOUTS,
  TONE_SCALE,
} from '../../utils/brandMapHelpers'

const CONTOUR_INDICES = Array.from({ length: 10 }, (_, i) => i)

export function BrandMapCanvas({
  region,
  district,
  local,
  layer,
  geo,
  items,
  max,
  keyName,
  hoverIndex,
  onHover,
  onLeave,
  onSelect,
  onBack,
  onOpenSearch,
}) {
  const canvasRef = useRef(null)
  const svgRef = useRef(null)
  const dragRef = useRef(null)
  const didPanRef = useRef(false)
  const [zoomState, setZoomState] = useState({ scopeKey: '', zoom: 1, pan: [0, 0] })
  const [tipPos, setTipPos] = useState({ left: 0, top: 0 })

  const scopeKey = `${region?.id || 'india'}`
  const zoom = zoomState.scopeKey === scopeKey ? zoomState.zoom : 1
  const pan = useMemo(
    () => (zoomState.scopeKey === scopeKey ? zoomState.pan : [0, 0]),
    [zoomState, scopeKey]
  )

  const baseBox = useMemo(() => {
    const box = region ? region.box : [-41, -5, 675, 666]
    if (!region) return box
    const [x, y, w, h] = box
    const u = Math.max(w / 710, h / 605)
    return [x - 48 * u, y - 45 * u, w + 96 * u, h + 90 * u]
  }, [region])

  const unitScale = useMemo(() => {
    if (!region) return 1
    const [, , w, h] = region.box
    return Math.max(w / 710, h / 605)
  }, [region])

  const viewBox = useMemo(() => {
    const [x, y, w, h] = baseBox
    const width = w / zoom
    const height = h / zoom
    const clamp = (v, delta) => Math.max(-delta / 2, Math.min(delta / 2, v))
    const px = clamp(pan[0], w - width)
    const py = clamp(pan[1], h - height)
    return [x + (w - width) / 2 + px, y + (h - height) / 2 + py, width, height].join(' ')
  }, [baseBox, zoom, pan])

  // Reserve space for counted district pins first; hide overlapping district names.
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg || !region) return
    const names = Array.from(svg.querySelectorAll('.at-district-name'))
    names.forEach((el) => {
      el.style.display = ''
    })
    const reserved = []
    const gap = baseBox[3] / 280
    const getBounds = (el) => {
      const box = el.getBBox()
      const mat = el.parentNode.transform.baseVal.consolidate()?.matrix
      if (!mat) return { x: box.x, y: box.y, w: box.width, h: box.height }
      return {
        x: box.x * mat.a + mat.e,
        y: box.y * mat.d + mat.f,
        w: box.width * mat.a,
        h: box.height * mat.d,
      }
    }
    const occupied = (b) =>
      reserved.some(
        (a) =>
          b.x < a.x + a.w + gap &&
          b.x + b.w + gap > a.x &&
          b.y < a.y + a.h + gap &&
          b.y + b.h + gap > a.y
      )
    svg.querySelectorAll('.at-pin .bm-pin').forEach((el) => {
      try {
        reserved.push(getBounds(el))
      } catch {
        // ignore detached SVG measurement
      }
    })
    const notes = Array.from(svg.querySelectorAll('.at-note')).sort(
      (a, b) =>
        Number(b.classList.contains('at-pin')) - Number(a.classList.contains('at-pin'))
    )
    for (const note of notes) {
      const nameEl = note.querySelector('.at-district-name')
      if (!nameEl) continue
      try {
        const b = getBounds(nameEl)
        if (occupied(b)) nameEl.style.display = 'none'
        else reserved.push(b)
      } catch {
        // ignore
      }
    }
  }, [region, geo, items, baseBox, zoom])

  const updateTooltipPosition = (index, clientX, clientY, fromKeyboard) => {
    const canvas = canvasRef.current
    const svg = svgRef.current
    if (!canvas) return
    const box = canvas.getBoundingClientRect()
    let x = clientX - box.left
    let y = clientY - box.top
    if (fromKeyboard && svg) {
      const shape = svg.querySelector(`.at-shape[data-shape="${index}"]`)
      if (shape) {
        const sb = shape.getBoundingClientRect()
        x = sb.left + sb.width / 2 - box.left
        y = sb.top + sb.height / 2 - box.top
      }
    }
    const estWidth = 225
    const estHeight = 112
    const left =
      x + 50 + estWidth < box.width ? x + 40 : x - 40 - estWidth
    setTipPos({
      left: Math.max(6, Math.min(box.width - estWidth - 6, left)),
      top: Math.max(6, Math.min(box.height - estHeight - 6, y - estHeight * 0.58)),
    })
  }

  const handleZoom = (action) => {
    onLeave()
    setZoomState((prev) => {
      const curZoom = prev.scopeKey === scopeKey ? prev.zoom : 1
      const curPan = prev.scopeKey === scopeKey ? prev.pan : [0, 0]
      if (action === 'reset') return { scopeKey, zoom: 1, pan: [0, 0] }
      const next = Math.max(
        1,
        Math.min(4, curZoom * (action === 'in' ? 1.5 : 1 / 1.5))
      )
      return { scopeKey, zoom: next, pan: next === 1 ? [0, 0] : curPan }
    })
  }

  const handlePointerDown = (e) => {
    didPanRef.current = false
    if (zoom <= 1 || !e.isPrimary) return
    const ctm = svgRef.current?.getScreenCTM()
    if (!ctm) return
    dragRef.current = { x: e.clientX, y: e.clientY, pan: [...pan], scale: ctm.a }
  }

  const handlePointerMove = (e) => {
    if (dragRef.current) {
      const dx = e.clientX - dragRef.current.x
      const dy = e.clientY - dragRef.current.y
      if (Math.hypot(dx, dy) > 4 || didPanRef.current) {
        didPanRef.current = true
        onLeave()
        try {
          svgRef.current?.setPointerCapture(e.pointerId)
        } catch {
          // ignore
        }
        const [x0, y0] = dragRef.current.pan
        const [, , w, h] = baseBox
        const nw = w / zoom
        const nh = h / zoom
        const clamp = (v, d) => Math.max(-d / 2, Math.min(d / 2, v))
        setZoomState({
          scopeKey,
          zoom,
          pan: [
            clamp(x0 - dx / dragRef.current.scale, w - nw),
            clamp(y0 - dy / dragRef.current.scale, h - nh),
          ],
        })
        return
      }
    }
    if (e.pointerType === 'touch') return
    const shape = e.target.closest?.('.at-shape')
    if (shape) {
      const idx = Number(shape.dataset.shape)
      onHover(idx)
      updateTooltipPosition(idx, e.clientX, e.clientY, false)
    } else if (hoverIndex >= 0) {
      onLeave()
    }
  }

  const handlePointerUp = () => {
    dragRef.current = null
  }

  const backLabel = district ? region?.name : 'All India'
  const showSearch = local || !region
  const hoveredItem = hoverIndex >= 0 ? items[hoverIndex] : null

  const legendContent = (() => {
    if (!local && region) {
      return (
        <div className="bm-scale">
          {MAP_SOURCES[layer].date} · State / UT total
        </div>
      )
    }
    const showDiscrete = max <= 4
    const discreteValues = showDiscrete
      ? Array.from({ length: max + 1 }, (_, i) => i)
      : []
    return (
      <div className="bm-scale">
        <strong>{keyName}</strong>
        {showDiscrete ? (
          discreteValues.map((v) => (
            <span key={v}>
              <i style={{ background: getScaleColor(v, max) }} />
              {fmtNum(v)}
            </span>
          ))
        ) : (
          <>
            <span>0</span>
            <div className="bm-ramp">
              {TONE_SCALE.map((t) => (
                <i key={t} style={{ background: t }} />
              ))}
            </div>
            <span>{fmtNum(max)}</span>
          </>
        )}
        {!local && layer === 'closed' && (
          <span>
            <i style={{ background: MISSING_COLOR }} />
            No data
          </span>
        )}
      </div>
    )
  })()

  return (
    <div
      className="at-canvas"
      ref={canvasRef}
      onPointerLeave={() => {
        dragRef.current = null
        onLeave()
      }}
    >
      <svg
        className="bm-contours"
        viewBox="0 0 850 695"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {CONTOUR_INDICES.map((i) => (
          <path
            key={i}
            transform={`translate(${i * 10} ${i * 12})`}
            d="M-35 389 C37 392 83 443 78 500 C73 576 137 581 187 626 S194 729 262 750 M594 -10 C608 85 709 42 737 114 C759 172 804 152 888 238 M540 743 C499 635 702 708 701 576 C700 490 773 443 896 449"
          />
        ))}
      </svg>

      <div className="bm-top">
        {region && (
          <button
            type="button"
            className="bm-back"
            onClick={(e) => onBack(e.detail === 0)}
          >
            <ArrowLeft size={17} strokeWidth={2.3} aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        )}
        {showSearch && (
          <button
            type="button"
            className="bm-search"
            aria-label={region ? 'Search districts' : 'Search states or UTs'}
            aria-haspopup="dialog"
            onClick={onOpenSearch}
          >
            <Search size={18} strokeWidth={2} aria-hidden="true" />
            <span>{region ? 'Search districts' : 'Search state or UT'}</span>
          </button>
        )}
      </div>

      <svg className="bm-north" viewBox="0 0 50 68" aria-hidden="true">
        <text x="25" y="12" fill="#324c73" textAnchor="middle" fontSize="13" fontWeight="800">
          N
        </text>
        <circle cx="25" cy="42" r="21" fill="#ffffffa6" stroke="#c1d4ea" />
        <path d="M25 18V23M25 61v5M1 42h5M44 42h5" stroke="#83a2c8" strokeWidth="1.6" />
        <path d="M25 24L33 42H17Z" fill="#ff5446" />
        <path d="M25 24L33 42H25Z" fill="#e7362f" />
        <path d="M25 60L33 42H17Z" fill="#214575" />
        <path d="M25 60L33 42H25Z" fill="#7288ab" />
        <circle cx="25" cy="42" r="2.7" fill="#fff" />
      </svg>

      <div className="at-stage">
        <svg
          ref={svgRef}
          role="group"
          aria-label={
            region
              ? `${region.name} districts`
              : 'India states and union territories'
          }
          viewBox={viewBox}
          className={`at-svg ${zoom > 1 ? 'at-pannable' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={(e) => {
            if (didPanRef.current) {
              didPanRef.current = false
              return
            }
            const shape = e.target.closest?.('.at-shape')
            if (shape) onSelect(Number(shape.dataset.shape), e.detail === 0)
          }}
          onFocus={(e) => {
            const shape = e.target.closest?.('.at-shape')
            if (shape && shape.matches(':focus-visible')) {
              const idx = Number(shape.dataset.shape)
              onHover(idx)
              updateTooltipPosition(idx, 0, 0, true)
            }
          }}
          onBlur={onLeave}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onLeave()
            const shape = e.target.closest?.('.at-shape')
            if (shape && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              onSelect(Number(shape.dataset.shape), true)
            }
          }}
        >
          {!region && (
            <g className="bm-seas" textAnchor="middle" aria-hidden="true">
              <text x="17" y="517">Arabian</text>
              <text x="17" y="536">Sea</text>
              <text x="369" y="466">Bay of</text>
              <text x="369" y="485">Bengal</text>
            </g>
          )}

          <g className="bm-land">
            {items.slice(0, geo.length).map(({ r, i, value, group }) => {
              const ink =
                region && !local
                  ? getScaleColor(region[layer], MAP_SOURCES[layer].total)
                  : getScaleColor(value, max)
              const caption = local
                ? `${fmtNum(value)} ${value === 1 ? 'brand' : 'brands'}`
                : region
                  ? `${fmtNum(group.length)} ${group.length === 1 ? 'brand' : 'brands'} on EarlyStage`
                  : `${value == null ? 'Unavailable' : fmtNum(value)} ${MAP_SOURCES[layer].name}`
              const chosen = region && r.name === district
              const isIsland =
                r.name.startsWith('Lakshadweep') ||
                r.name.includes('Andaman') ||
                r.name.startsWith('Nicobars')
              return (
                <g
                  key={r.id || r.name}
                  className={`at-shape ${chosen ? 'chosen' : ''} ${hoverIndex === i ? 'hovered' : ''} ${isIsland ? 'is-island' : ''}`}
                  data-shape={i}
                  tabIndex={0}
                  role="button"
                  aria-label={`${r.name}, ${caption}`}
                >
                  <path
                    strokeLinejoin="round"
                    fillRule="evenodd"
                    d={r.path}
                    fill={ink}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              )
            })}
          </g>

          {items.slice(0, geo.length).map(({ r, i, value }) => {
            const [radius, px, py] = r.point
            const ink =
              region && !local
                ? getScaleColor(region[layer], MAP_SOURCES[layer].total)
                : getScaleColor(value, max)
            const callout = !region ? SMALL_AREA_CALLOUTS[r.code] : null

            if (callout) {
              const [cx, cy, label] = callout
              const text = label + (value && local ? ` · ${fmtNum(value)}` : '')
              const anchor = px > cx ? 'end' : 'start'
              const elbow = px > cx ? cx + 12 : cx - 12
              const start = px > cx ? cx + 4 : cx - 4
              return (
                <g
                  key={`note-${r.code}`}
                  className={`at-note bm-callout ${hoverIndex === i ? 'hovered' : ''}`}
                  aria-hidden="true"
                >
                  <path
                    d={`M${px},${py} L${elbow},${cy} H${start}`}
                    fill="none"
                    stroke="#7897b8"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx={px}
                    cy={py}
                    r="5.5"
                    stroke="#fff"
                    strokeWidth="2"
                    fill={value ? ink : '#6b8eb5'}
                  />
                  <text
                    x={cx}
                    y={cy + 5}
                    textAnchor={anchor}
                    fontSize="14.1"
                    fill="#3c597b"
                  >
                    {text}
                  </text>
                </g>
              )
            }

            const pin = local && value > 0
            const code = region ? r.name : r.code
            const showName =
              region && (radius / unitScale > 20 || pin || geo.length <= 4)
            let fontSize = region
              ? Math.min(16, ((radius / unitScale) * 3.7) / code.length)
              : 14
            if ((geo.length <= 4 && region) || pin) fontSize = 15

            const hasDistrictText = region && showName && fontSize >= 10
            const hasStateCode = !region && !pin && radius > 9.8
            const hasPinCode = !region && pin && radius >= 23
            const hasDot =
              region &&
              !pin &&
              (region.code === 'LD' || (geo.length <= 4 && radius / unitScale < 6))

            if (!pin && !hasDistrictText && !hasStateCode && !hasDot) return null

            const cx = hasDistrictText
              ? Math.min(
                  Math.max(
                    (baseBox[0] - px) / unitScale + code.length * fontSize * 0.28,
                    0
                  ),
                  (baseBox[0] + baseBox[2] - px) / unitScale -
                    code.length * fontSize * 0.28
                )
              : 0

            const pinText =
              value < 1000
                ? fmtNum(value)
                : Intl.NumberFormat('en', {
                    notation: 'compact',
                    maximumFractionDigits: 0,
                  }).format(value)

            return (
              <g
                key={`note-${r.id || r.name}`}
                aria-hidden="true"
                className={`at-note ${pin ? 'at-pin' : ''} ${hoverIndex === i ? 'hovered' : ''}`}
                transform={`translate(${px} ${py}) scale(${unitScale})`}
              >
                {pin && (
                  <g className="bm-pin">
                    <path
                      d="M0 13C-2 13-17 -2-17-11a17 17 0 1 1 34 0C17-2 2 13 0 13Z"
                      fill="#fff"
                      stroke="#153fb9"
                      strokeWidth="1.5"
                    />
                    <text
                      y="-5.7"
                      fontWeight="830"
                      fontSize={value < 100 ? 17 : value < 1000 ? 14 : 11}
                      fill="#1542b4"
                    >
                      {pinText}
                    </text>
                  </g>
                )}
                {hasDistrictText && (
                  <text
                    className="at-district-name"
                    x={cx}
                    y={pin ? 36 : 5}
                    fontSize={fontSize}
                    fill="#223c62"
                  >
                    {code}
                  </text>
                )}
                {hasStateCode && (
                  <text
                    fill={value && max && value / max > 0.24 ? '#fff' : '#435f87'}
                    fontSize={radius < 15 ? 12.5 : 14}
                    y="5"
                  >
                    {code}
                  </text>
                )}
                {hasPinCode && (
                  <text fontSize="11" fill="#fff" y="24" className="bm-pin-code">
                    {code}
                  </text>
                )}
                {hasDot && <circle r="4" fill="#6481b0" />}
              </g>
            )
          })}
        </svg>
      </div>

      <div className="at-zoom">
        <button
          type="button"
          aria-label="Zoom in"
          title="Zoom in"
          disabled={zoom >= 4}
          onClick={() => handleZoom('in')}
        >
          <Plus size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          title="Zoom out"
          disabled={zoom <= 1}
          onClick={() => handleZoom('out')}
        >
          <Minus size={19} strokeWidth={2} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Fit map"
          title="Fit map"
          onClick={() => handleZoom('reset')}
        >
          <Expand size={17} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {hoveredItem && (
        <div
          className="at-pop"
          role="tooltip"
          style={{ left: tipPos.left, top: tipPos.top }}
        >
          <strong>{hoveredItem.r.name}</strong>
          {local || region ? (
            <>
              <div>
                <span>EarlyStage brands</span>
                <b>{fmtNum(hoveredItem.group.length)}</b>
              </div>
              {local && layer !== 'all' && (
                <div>
                  <span>{MAP_LAYERS[layer]}</span>
                  <b>{fmtNum(hoveredItem.value)}</b>
                </div>
              )}
              {hoveredItem.group.length > 0 && layer === 'all' && (
                <>
                  <div>
                    <span>Active</span>
                    <b>{fmtNum(sliceByLayer(hoveredItem.group, 'active').length)}</b>
                  </div>
                  <div>
                    <span>Closed</span>
                    <b>{fmtNum(sliceByLayer(hoveredItem.group, 'closed').length)}</b>
                  </div>
                  <div>
                    <span>DPIIT recognised</span>
                    <b>
                      {fmtNum(sliceByLayer(hoveredItem.group, 'recognised').length)}
                    </b>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <div>
                <span>DPIIT · Jun 2026</span>
                <b>{fmtNum(hoveredItem.r.recognised)}</b>
              </div>
              <div>
                <span>Closed · Oct 2025</span>
                <b>{fmtNum(hoveredItem.r.closed)}</b>
              </div>
              <div>
                <span>EarlyStage brands</span>
                <b>{fmtNum(hoveredItem.group.length)}</b>
              </div>
            </>
          )}
        </div>
      )}

      {legendContent}
    </div>
  )
}
