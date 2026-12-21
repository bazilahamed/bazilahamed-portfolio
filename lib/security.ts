import { createHash, timingSafeEqual } from 'crypto'
import type { NextRequest } from 'next/server'

// Client IP as seen by the platform proxy (Vercel sets these headers).
export function getIP(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return req.headers.get('x-real-ip') || fwd || 'unknown'
}

// Constant-time string comparison (hashes first so lengths never leak).
export function safeEqual(a: unknown, b: unknown): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

// Small in-memory limiter. On serverless each instance keeps its own counters,
// so this is a speed bump, not a hard guarantee. Good enough for a personal site.
type Bucket = { count: number; reset: number; blockedUntil: number }
const store = new Map<string, Bucket>()

export function hit(key: string, max: number, windowMs: number, blockMs = windowMs) {
  const now = Date.now()
  if (store.size > 5000) {
    store.forEach((v, k) => { if (v.reset < now && v.blockedUntil < now) store.delete(k) })
  }
  let b = store.get(key)
  if (!b || (b.reset < now && b.blockedUntil < now)) {
    b = { count: 0, reset: now + windowMs, blockedUntil: 0 }
    store.set(key, b)
  }
  if (b.blockedUntil > now) return { ok: false, retryMs: b.blockedUntil - now }
  b.count++
  if (b.count > max) {
    b.blockedUntil = now + blockMs
    return { ok: false, retryMs: blockMs }
  }
  return { ok: true, retryMs: 0 }
}

export function clearKey(key: string) { store.delete(key) }

export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true // non-browser callers; still need the password
  try { return new URL(origin).host === req.headers.get('host') } catch { return false }
}

export function clean(s: unknown, max: number): string {
  if (typeof s !== 'string') return ''
  // strip control characters, collapse nothing else
  return s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max)
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}
