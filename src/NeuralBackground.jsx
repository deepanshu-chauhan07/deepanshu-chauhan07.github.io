import { useEffect, useRef } from 'react'

// Faint neural-network background: drifting nodes, links between near
// neighbours, and small signals that travel along the links.
export default function NeuralBackground() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, dpr = 1, nodes = [], pulses = [], raf = 0, last = 0
    const LINK = 150

    function setup() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(90, Math.max(28, (w * h) / 16000)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: 1.4 + Math.random() * 1.4,
      }))
      pulses = []
    }

    function neighbours(i) {
      const a = nodes[i], out = []
      for (let j = 0; j < nodes.length; j++) {
        if (j === i) continue
        const b = nodes[j]
        if (Math.hypot(a.x - b.x, a.y - b.y) < LINK) out.push(j)
      }
      return out
    }

    function spawnPulse() {
      const from = Math.floor(Math.random() * nodes.length)
      const n = neighbours(from)
      if (n.length) pulses.push({ from, to: n[Math.floor(Math.random() * n.length)], t: 0, hops: 3 })
    }

    function draw(time) {
      const dt = last ? Math.min(time - last, 50) : 16
      last = time
      ctx.clearRect(0, 0, w, h)

      if (!reduce) {
        for (const p of nodes) {
          p.x += p.vx * dt * 0.06
          p.y += p.vy * dt * 0.06
          if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20
          if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20
        }
      }

      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < LINK) {
            ctx.strokeStyle = `rgba(29, 78, 216, ${0.13 * (1 - d / LINK)})`
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
          }
        }
      }

      ctx.fillStyle = 'rgba(29, 78, 216, 0.22)'
      for (const p of nodes) {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
      }

      if (!reduce) {
        if (pulses.length < 6 && Math.random() < 0.03) spawnPulse()
        for (const s of pulses) {
          const a = nodes[s.from], b = nodes[s.to]
          s.t += dt / 900
          const t = Math.min(s.t, 1)
          const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t
          const g = ctx.createRadialGradient(x, y, 0, x, y, 7)
          g.addColorStop(0, 'rgba(29, 78, 216, 0.55)')
          g.addColorStop(1, 'rgba(29, 78, 216, 0)')
          ctx.fillStyle = g
          ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill()
          if (s.t >= 1) {
            const n = neighbours(s.to).filter(k => k !== s.from)
            s.hops -= 1
            if (s.hops > 0 && n.length && Math.hypot(a.x - b.x, a.y - b.y) < LINK * 1.2) {
              s.from = s.to; s.to = n[Math.floor(Math.random() * n.length)]; s.t = 0
            } else s.done = true
          }
        }
        pulses = pulses.filter(s => !s.done)
        raf = requestAnimationFrame(draw)
      }
    }

    function start() {
      cancelAnimationFrame(raf)
      last = 0
      raf = requestAnimationFrame(draw)
    }

    setup(); start()
    let resizeTimer
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { setup(); start() }, 150) }
    const onVisibility = () => { if (document.hidden) cancelAnimationFrame(raf); else start() }
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} className="neural-bg" aria-hidden="true" />
}
