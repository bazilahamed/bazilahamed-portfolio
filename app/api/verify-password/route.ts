import { NextRequest, NextResponse } from 'next/server'
import { getIP, hit, clearKey, safeEqual, sameOrigin } from '@/lib/security'

export const dynamic = 'force-dynamic'

const MAX = 3
const LOCK = 15 * 60 * 1000

export async function POST(req: NextRequest) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    const key = 'login:' + getIP(req)

    const adminPw = process.env.ADMIN_PASSWORD
    if (!adminPw) return NextResponse.json({ error: 'Not configured' }, { status: 500 })

    const raw = await req.text()
    if (raw.length > 2000) return NextResponse.json({ error: 'Bad request' }, { status: 413 })
    let password: unknown
    try { password = JSON.parse(raw)?.password } catch { password = undefined }

    if (safeEqual(password, adminPw)) {
      clearKey(key)
      return NextResponse.json({ success: true })
    }

    const r = hit(key, MAX - 1, LOCK, LOCK)
    if (!r.ok) {
      const m = Math.ceil(r.retryMs / 60000)
      return NextResponse.json({ error: `Locked. Try again in ${m} minute(s).` }, { status: 429 })
    }
    return NextResponse.json({ error: 'Access denied.' }, { status: 401 })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
