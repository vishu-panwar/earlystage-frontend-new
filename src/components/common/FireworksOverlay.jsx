import { useEffect, useRef } from 'react'

const COLORS = [
  '#ffd43b',
  '#ff9f1c',
  '#205bef',
  '#4dabf7',
  '#ff5c8a',
  '#12b886',
  '#ffffff',
  '#c084fc',
]

export function FireworksOverlay({ active = false, durationMs = 15000, onFinish }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return undefined
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t = window.setTimeout(() => onFinish?.(), durationMs)
      return () => window.clearTimeout(t)
    }

    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const onResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    const particles = []
    const rockets = []
    const startedAt = performance.now()
    let nextLaunch = startedAt
    let rafId = 0

    const spawnRocket = () => {
      const x = width * (0.12 + Math.random() * 0.76)
      const targetY = height * (0.12 + Math.random() * 0.36)
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]
      rockets.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -(11 + Math.random() * 4.5),
        targetY,
        color,
      })
    }

    const explode = (x, y, baseColor) => {
      const count = 60 + Math.floor(Math.random() * 32)
      const secondColor = COLORS[Math.floor(Math.random() * COLORS.length)]
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14
        const speed = 2.2 + Math.random() * 5.8
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.012,
          size: 2 + Math.random() * 2.6,
          color: i % 3 === 0 ? secondColor : baseColor,
        })
      }
      // Extra shimmering gold center sparks
      for (let j = 0; j < 18; j++) {
        const a = Math.random() * Math.PI * 2
        const s = 0.6 + Math.random() * 2.6
        particles.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          alpha: 1,
          decay: 0.018 + Math.random() * 0.015,
          size: 1.5 + Math.random() * 1.4,
          color: '#fff3bf',
        })
      }
    }

    // Immediate opening salvo!
    spawnRocket()
    window.setTimeout(spawnRocket, 180)
    window.setTimeout(spawnRocket, 360)

    const tick = (now) => {
      const elapsed = now - startedAt
      ctx.clearRect(0, 0, width, height)

      // Launch new aerial crackers until last 2.2 seconds
      if (elapsed < durationMs - 2200 && now >= nextLaunch) {
        spawnRocket()
        if (Math.random() > 0.42) spawnRocket()
        nextLaunch = now + 420 + Math.random() * 520
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.x += r.vx
        r.y += r.vy
        r.vy += 0.14
        ctx.beginPath()
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = r.color
        ctx.fill()
        // Golden tail
        ctx.beginPath()
        ctx.moveTo(r.x, r.y)
        ctx.lineTo(r.x - r.vx * 2.5, r.y + 14)
        ctx.strokeStyle = 'rgba(255, 224, 102, 0.7)'
        ctx.lineWidth = 2
        ctx.stroke()
        if (r.y <= r.targetY || r.vy >= -0.5) {
          explode(r.x, r.y, r.color)
          rockets.splice(i, 1)
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.985
        p.vy = p.vy * 0.985 + 0.065
        p.alpha -= p.decay
        if (p.alpha <= 0) {
          particles.splice(i, 1)
          continue
        }
        ctx.globalAlpha = Math.max(0, p.alpha)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (elapsed < durationMs || particles.length > 0 || rockets.length > 0) {
        rafId = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, width, height)
        onFinish?.()
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      ctx.clearRect(0, 0, width, height)
    }
  }, [active, durationMs, onFinish])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9998,
      }}
    />
  )
}
