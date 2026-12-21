'use client'
import { useEffect } from 'react'

// Scroll reveal, 3D card tilt and scroll progress bar. Attribute driven: data-reveal, data-tilt.
export default function Fx() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    document.documentElement.classList.add('fx')

    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { (e.target as HTMLElement).classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    const seen = () => document.querySelectorAll('[data-reveal]:not(.in)').forEach(el => io.observe(el))
    seen()
    const mo = new MutationObserver(seen)
    mo.observe(document.body, { childList: true, subtree: true })

    const bar = document.getElementById('progress')
    const onScroll = () => {
      if (!bar) return
      const h = document.documentElement
      bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`
      document.documentElement.style.setProperty('--sy', String(window.scrollY))
    }
    let tick = false
    const par = () => {
      tick = false
      const vh = window.innerHeight
      document.querySelectorAll<HTMLElement>('[data-par]').forEach(el => {
        const r = el.getBoundingClientRect()
        if (r.bottom < -200 || r.top > vh + 200) return
        const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.par || '0.1')
        el.style.setProperty('--py', off.toFixed(1) + 'px')
      })
      document.querySelectorAll<HTMLElement>('[data-prog]').forEach(el => {
        const r = el.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / Math.max(1, r.height)))
        el.style.setProperty('--prog', p.toFixed(3))
      })
    }
    const onS = () => { onScroll(); if (!tick) { tick = true; requestAnimationFrame(par) } }
    window.addEventListener('scroll', onS, { passive: true }); onS()

    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.('[data-tilt]') as HTMLElement | null
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
      el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg')
      el.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg')
      el.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(0) + '%')
      el.style.setProperty('--my', ((y + 0.5) * 100).toFixed(0) + '%')
    }
    const leave = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.('[data-tilt]') as HTMLElement | null
      if (el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg') }
    }
    if (fine && !reduce) {
      document.addEventListener('pointermove', move, { passive: true })
      document.addEventListener('pointerout', leave, { passive: true })
    }
    return () => { io.disconnect(); mo.disconnect(); window.removeEventListener('scroll', onS); document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', leave) }
  }, [])
  return <div id="progress" className="progress" aria-hidden="true" />
}
