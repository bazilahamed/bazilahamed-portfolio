'use client'
import { useEffect, useState } from 'react'

// Opening sequence: a 3D padlock is scanned and verified while a ring fills,
// the shackle lifts, the name appears, then the doors part.
// The timeline is pure CSS (it self-hides if JS fails). JS drives the % counter, skip and once-per-session.
const LOG = ['TLS 1.3 handshake', 'Certificate chain verified', 'Firewall policy loaded', 'Threat feed synced', 'Identity confirmed']

export default function LockIntro() {
  const [gone, setGone] = useState(false)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    try { sessionStorage.setItem('lock-seen', '1') } catch {}
    const t = setTimeout(() => setGone(true), 6300)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') setGone(true) }
    window.addEventListener('keydown', k)
    const start = performance.now() + 350
    let raf = 0
    const tick = (now: number) => {
      const x = Math.min(1, Math.max(0, (now - start) / 3700))
      setPct(Math.round((1 - Math.pow(1 - x, 2.4)) * 100))
      if (x < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { clearTimeout(t); cancelAnimationFrame(raf); window.removeEventListener('keydown', k) }
  }, [])

  if (gone) return null
  const faces = ['f', 'b', 'l', 'r', 't', 'u']
  return (
    <div className="lock" role="presentation" aria-hidden="true">
      <div className="lock-dots">
        {Array.from({ length: 26 }).map((_, i) => (
          <i key={i} style={{ left: ((i * 37) % 100) + '%', top: 40 + ((i * 53) % 55) + '%', animationDelay: ((i % 9) * 0.55) + 's', animationDuration: 3.5 + (i % 5) * 0.8 + 's' }} />
        ))}
      </div>
      <div className="door dl" /><div className="door dr" />
      <div className="lock-stage">
        <div className="lock-scene">
          <div className="lock-aura" />
          <svg className="lock-prog" viewBox="0 0 280 280">
            <circle className="bgc" cx="140" cy="140" r="140" transform="scale(1)" style={{ r: 139 } as any} />
            <circle className="ticks" cx="140" cy="140" r="128" />
            <circle className="fg" cx="140" cy="140" r="139" />
          </svg>
          <div className="ring r1" /><div className="ring r2" /><div className="ring r3" />
          <div className="padlock">
            <div className="shackle">
              {[-12, -6, 0, 6, 12].map(z => <i key={z} style={{ transform: `translateZ(${z}px)` }} />)}
            </div>
            <div className="body">
              {faces.map(f => <b key={f} className={'face ' + f}>{f === 'f' && <span className="keyhole" />}</b>)}
            </div>
          </div>
          <div className="scan" />
        </div>
        <div className="lock-pct">{String(pct).padStart(3, '0')}<small>%</small></div>
        <div className="lock-log">
          {LOG.map((l, i) => <span key={l} style={{ ['--i' as any]: i }}><b>[ OK ]</b>{l}</span>)}
          <span style={{ ['--i' as any]: LOG.length + 1.2 }}>ACCESS GRANTED</span>
        </div>
        <div className="lock-name"><strong>Ahamed Bazil</strong><span>DevOps &amp; Cybersecurity Lead</span></div>
        <button className="lock-skip" onClick={() => setGone(true)}>Skip</button>
      </div>
    </div>
  )
}
