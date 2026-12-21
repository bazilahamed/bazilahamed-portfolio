import { NextRequest, NextResponse } from 'next/server'
import { getIP, hit, safeEqual, sameOrigin } from '@/lib/security'

export const dynamic = 'force-dynamic'

const MAX_BYTES = 300 * 1024

function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}

// Only accept the shape the site actually uses; drop anything unexpected.
function validate(d: unknown): { ok: true; data: Record<string, unknown> } | { ok: false; why: string } {
  if (!isObj(d)) return { ok: false, why: 'Invalid data' }
  if (!isObj(d.hero)) return { ok: false, why: 'hero missing' }
  for (const k of ['skills', 'experience', 'certifications'] as const) {
    if (!Array.isArray(d[k])) return { ok: false, why: `${k} must be a list` }
    if ((d[k] as unknown[]).length > 100) return { ok: false, why: `${k} too long` }
  }
  const out: Record<string, unknown> = { hero: d.hero, skills: d.skills, experience: d.experience, certifications: d.certifications }
  return { ok: true, data: out }
}

export async function POST(req: NextRequest) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const ip = getIP(req)
    const rl = hit('save:' + ip, 20, 10 * 60 * 1000, 15 * 60 * 1000)
    if (!rl.ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

    const raw = await req.text()
    if (raw.length > MAX_BYTES) return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    let body: any
    try { body = JSON.parse(raw) } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }

    const adminPw = process.env.ADMIN_PASSWORD
    if (!adminPw) return NextResponse.json({ error: 'Not configured' }, { status: 500 })

    if (!safeEqual(body?.password, adminPw)) {
      // failed guesses here count against the same lockout as the login route
      const f = hit('login:' + ip, 2, 15 * 60 * 1000, 15 * 60 * 1000)
      return NextResponse.json({ error: f.ok ? 'Unauthorized' : 'Locked' }, { status: f.ok ? 401 : 429 })
    }

    if (body.checkOnly) return NextResponse.json({ success: true })

    const v = validate(body.data)
    if (!v.ok) return NextResponse.json({ error: v.why }, { status: 400 })

    const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env
    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
      return NextResponse.json({ error: 'GitHub config missing' }, { status: 500 })
    }

    const FILE_PATH = 'content/data.json'
    const url = `https://api.github.com/repos/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_REPO)}/contents/${FILE_PATH}`
    const headers = { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' }

    const getRes = await fetch(url, { headers, cache: 'no-store' })
    const sha = getRes.ok ? (await getRes.json()).sha : undefined

    const content = Buffer.from(JSON.stringify(v.data, null, 2)).toString('base64')
    const putRes = await fetch(url, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Update portfolio content', content, sha }),
    })
    if (!putRes.ok) return NextResponse.json({ error: 'GitHub update failed' }, { status: 502 })

    return NextResponse.json({ success: true, message: 'Content updated. Vercel will redeploy shortly.' })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
