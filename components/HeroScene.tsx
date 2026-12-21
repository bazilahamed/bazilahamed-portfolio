'use client'
import { useEffect, useRef } from 'react'

// One fixed 3D globe behind the whole page. It glides, scales and spins as you scroll
// from section to section. Pure canvas, no libraries.
type WP = { x: number; y: number; R: number; a: number }
const DESK: Record<string, WP> = {
  top: { x: .74, y: .5, R: .42, a: 1 },
  about: { x: .84, y: .42, R: .26, a: .75 },
  experience: { x: .9, y: .62, R: .2, a: .4 },
  skills: { x: .5, y: .5, R: .52, a: .2 },
  certifications: { x: .1, y: .4, R: .26, a: .5 },
  lab: { x: .88, y: .5, R: .3, a: .55 },
  contact: { x: .5, y: .46, R: .5, a: .38 },
}
const MOB: Record<string, WP> = {
  top: { x: .5, y: .3, R: .46, a: .85 },
  about: { x: .8, y: .18, R: .3, a: .4 },
  experience: { x: .85, y: .8, R: .3, a: .25 },
  skills: { x: .5, y: .5, R: .7, a: .14 },
  certifications: { x: .2, y: .8, R: .3, a: .25 },
  lab: { x: .8, y: .2, R: .3, a: .3 },
  contact: { x: .5, y: .4, R: .6, a: .25 },
}
const IDS = ['top', 'about', 'experience', 'skills', 'certifications', 'lab', 'contact']

export default function HeroScene() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, raf = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight
      cv.width = W * dpr; cv.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const N = W < 600 ? 240 : 440
    const pts: { x: number; y: number; z: number; hub: boolean }[] = []
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = Math.PI * (3 - Math.sqrt(5)) * i
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, hub: i % 37 === 0 })
    }
    const hubs = pts.filter(p => p.hub)

    const cur = { x: .74, y: .5, R: .42, a: 1 }
    let target: WP = DESK.top
    let ry = 0, rx = -0.25, tx = 0, ty = 0, mx = 0, my = 0, tt = 0, lastY = window.scrollY, vel = 0

    const pick = () => {
      const mid = window.innerHeight * 0.45
      let id = 'top'
      for (const k of IDS) {
        const el = k === 'top' ? document.querySelector('.hero') : document.getElementById(k)
        if (el && (el as HTMLElement).getBoundingClientRect().top <= mid) id = k
      }
      target = (window.innerWidth < 760 ? MOB : DESK)[id]
    }
    const onMove = (e: PointerEvent) => { mx = (e.clientX / W - 0.5) * 2; my = (e.clientY / H - 0.5) * 2 }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', pick, { passive: true })
    window.addEventListener('resize', () => { resize(); pick() })
    pick()

    const proj = (x: number, y: number, z: number, R: number, cx: number, cy: number) => {
      const c1 = Math.cos(ry), s1 = Math.sin(ry), c2 = Math.cos(rx), s2 = Math.sin(rx)
      const X = x * c1 + z * s1
      let Z = -x * s1 + z * c1
      const Y = y * c2 - Z * s2
      Z = y * s2 + Z * c2
      const s = 1 / (1 - Z * 0.35)
      return { x: cx + X * R * s, y: cy + Y * R * s, z: Z, s }
    }

    const draw = () => {
      tt++
      ctx.clearRect(0, 0, W, H)
      const m = Math.min(W, H)
      const cx = cur.x * W, cy = cur.y * H, R = cur.R * m, A = cur.a
      ctx.globalAlpha = A
      const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.6)
      g.addColorStop(0, 'rgba(255,150,70,.18)'); g.addColorStop(1, 'rgba(255,150,70,0)')
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

      for (let k = 0; k < 2; k++) {
        ctx.beginPath()
        for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.06) {
          const tilt = k ? 0.9 : -0.5
          const x = Math.cos(a + tt * 0.002 * (k ? -1 : 1)) * 1.22, z = Math.sin(a + tt * 0.002 * (k ? -1 : 1)) * 1.22
          const p = proj(x, z * Math.sin(tilt) * 0.5, z * Math.cos(tilt), R, cx, cy)
          a === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)
        }
        ctx.strokeStyle = 'rgba(230,230,240,.16)'; ctx.lineWidth = 1; ctx.stroke()
      }

      for (let i = 0; i < hubs.length; i++) for (let j = i + 1; j < hubs.length; j++) {
        const a = hubs[i], b = hubs[j]
        if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > 0.8) continue
        const pa = proj(a.x, a.y, a.z, R, cx, cy), pb = proj(b.x, b.y, b.z, R, cx, cy)
        const mxp = (a.x + b.x) / 2, myp = (a.y + b.y) / 2, mzp = (a.z + b.z) / 2
        const l = Math.hypot(mxp, myp, mzp) || 1
        const pm = proj(mxp / l * 1.15, myp / l * 1.15, mzp / l * 1.15, R, cx, cy)
        const front = (pa.z + pb.z) / 2
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.quadraticCurveTo(pm.x, pm.y, pb.x, pb.y)
        ctx.strokeStyle = `rgba(255,170,90,${0.16 + 0.4 * Math.max(0, front)})`; ctx.lineWidth = 1; ctx.stroke()
        const u = ((tt * 0.006) + (i * 7 + j * 3) * 0.137) % 1
        const px = (1 - u) * (1 - u) * pa.x + 2 * (1 - u) * u * pm.x + u * u * pb.x
        const py = (1 - u) * (1 - u) * pa.y + 2 * (1 - u) * u * pm.y + u * u * pb.y
        ctx.fillStyle = `rgba(255,236,200,${0.35 + 0.65 * Math.max(0, front)})`
        ctx.beginPath(); ctx.arc(px, py, 1.8, 0, 7); ctx.fill()
      }

      const ps = pts.map(p => ({ p, q: proj(p.x, p.y, p.z, R, cx, cy) })).sort((a, b) => a.q.z - b.q.z)
      for (const { p, q } of ps) {
        const d = (q.z + 1) / 2
        if (p.hub) {
          ctx.fillStyle = `rgba(255,196,120,${0.5 + 0.5 * d})`
          ctx.beginPath(); ctx.arc(q.x, q.y, (2.2 + 2 * d) * q.s, 0, 7); ctx.fill()
          ctx.strokeStyle = `rgba(255,196,120,${0.25 * d})`
          ctx.beginPath(); ctx.arc(q.x, q.y, (6 + 3 * d) * q.s, 0, 7); ctx.stroke()
        } else {
          ctx.fillStyle = `rgba(225,228,245,${0.10 + 0.6 * d})`
          ctx.beginPath(); ctx.arc(q.x, q.y, (0.7 + 1.1 * d) * q.s, 0, 7); ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const loop = () => {
      const sy = window.scrollY
      vel += ((sy - lastY) - vel) * 0.15; lastY = sy
      for (const k of ['x', 'y', 'R', 'a'] as const) cur[k] += (target[k] - cur[k]) * 0.055
      tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05
      ry += 0.0032 + tx * 0.002 + vel * 0.0016        // spins faster while you scroll
      rx = -0.25 + ty * 0.2 + Math.max(-0.5, Math.min(0.5, vel * 0.01))
      draw()
      raf = requestAnimationFrame(loop)
    }
    if (reduce) draw(); else loop()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); window.removeEventListener('scroll', pick) }
  }, [])

  return <canvas ref={ref} className="scene" aria-hidden="true" />
}
