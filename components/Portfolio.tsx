'use client'
import { useEffect, useState } from 'react'
import AIChatbot from './AIChatbot'
import HeroScene from './HeroScene'
import Fx from './Fx'
import LockIntro from './LockIntro'

export type Data = {
  hero: { name: string; title: string; tagline?: string; bio: string; location: string; email: string; phone: string; linkedin: string; profileImage: string; resumeUrl?: string }
  skills: Array<{ id: string; title: string; description: string; technologies: string[] }>
  experience: Array<{ id: string; title: string; company: string; location: string; period: string; description: string; achievements: string[] }>
  certifications: Array<{ id: string; name: string; icon?: string; category: string; image: string }>
}

const NAV = [
  { id: 'about', l: 'About' },
  { id: 'experience', l: 'Experience' },
  { id: 'skills', l: 'Skills' },
  { id: 'certifications', l: 'Certifications' },
  { id: 'lab', l: 'Cyber Lab' },
  { id: 'contact', l: 'Contact' },
]

export default function Portfolio({ data }: { data: Data }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const h = data.hero

  useEffect(() => {
    const onScroll = () => {
      let cur = ''
      for (const n of NAV) {
        const el = document.getElementById(n.id)
        if (el && el.getBoundingClientRect().top <= 120) cur = n.id
      }
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const safeLink = (u: string) => (/^https?:\/\//i.test(u) ? u : '')

  return (
    <>
      <HeroScene />
      <div className="vignette" aria-hidden="true" />
      <LockIntro />
      <Fx />
      <header className="top">
        <div className="wrap">
          <a href="#" className="brand">{h.name}</a>
          <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
          <nav id="nav" className={'nav' + (open ? ' open' : '')} aria-label="Main">
            {NAV.map(n => (
              <a key={n.id} href={'#' + n.id} className={active === n.id ? 'on' : ''} onClick={() => setOpen(false)}>{n.l}</a>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <div className="label rv" style={{ ['--d' as any]: '0ms' }}>{h.location} · Available for conversations</div>
              <h1>
                {h.name.split(' ').map((w, i) => <span className="ln" key={i}><span style={{ ['--d' as any]: 120 + i * 140 + 'ms' }}>{w}</span></span>)}
              </h1>
              <div className="role rv" style={{ ['--d' as any]: '520ms' }}>{h.title}</div>
              <p className="rv" style={{ ['--d' as any]: '640ms' }}>{h.bio}</p>
              <div className="links rv" style={{ ['--d' as any]: '760ms' }}>
                <a className="btn light" href="#contact">Get in touch</a>
                {safeLink(h.resumeUrl || '') && <a className="btn ghost" href={h.resumeUrl} target="_blank" rel="noopener noreferrer">Résumé</a>}
                {safeLink(h.linkedin) && <a className="tlink" href={h.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
              </div>
            </div>
            {h.profileImage && safeLink(h.profileImage) && <img className="portrait" src={h.profileImage} alt={h.name} />}
          </div>
          <a className="scrollcue" href="#about" aria-label="Scroll to About"><span /></a>
        </section>

        <div className="marquee" aria-hidden="true"><div>{[0, 1].map(k => <span key={k}>AWS · Oracle Cloud · DigitalOcean · CI/CD · CloudWatch · S3 + CloudFront · PostgreSQL · Redis · Celery · Azure · Entra ID · FortiGate · Sophos · SIEM · EDR/XDR · Backups &amp; DR · Compliance · </span>)}</div></div>

        <section id="about" className="sec">
          <span className="gword" data-par="-0.12" aria-hidden="true">About</span>
          <div className="wrap">
            <h2 data-reveal>About</h2>
            <div className="cols">
              <p className="muted" data-reveal>
                I work across DevOps and security, which in practice means the same infrastructure seen from two sides: how it gets built and shipped, and how it stays safe once it is running. My days are split between cloud environments, networks, identity and the tooling that watches over them.
              </p>
              <div className="dl" data-reveal>
                <div><span className="label">Based in</span><br />{h.location}</div>
                <div><span className="label">Role</span><br />{h.title}</div>
                <div><span className="label">Focus</span><br />Cloud security, networking, identity, automation</div>
              </div>
            </div>
            <div className="stats" data-reveal>
              <div><b>{new Date().getFullYear() - (parseInt((data.experience[0]?.period.match(/\d{4}/) || ['0'])[0]) || new Date().getFullYear())}+</b><span>years in current role</span></div>
              <div><b>{data.certifications.length}</b><span>certifications</span></div>
              <div><b>3</b><span>clouds: Azure, AWS, Oracle</span></div>
              <div><b>{data.skills.length}</b><span>core focus areas</span></div>
            </div>
          </div>
        </section>

        <section id="experience" className="sec">
          <span className="gword" data-par="-0.12" aria-hidden="true">Career</span>
          <div className="wrap">
            <h2 data-reveal>Experience</h2>
            {data.experience.map(e => (
              <article key={e.id} className="exp">
                <aside className="exp-side" data-reveal>
                  <span className="label">{e.period}</span>
                  <h3>{e.title}</h3>
                  <div className="muted">{e.company}{e.location ? ', ' + e.location : ''}</div>
                  <p className="muted">{e.description}</p>
                </aside>
                <div className="road" data-prog>
                  <div className="road-line"><i /></div>
                  <ul className="steps">
                    {e.achievements.map((a, i) => (
                      <li key={i} data-reveal="3d" data-tilt style={{ ['--d' as any]: (i % 3) * 70 + 'ms' }}>
                        <span className="node" /><span className="n">{String(i + 1).padStart(2, '0')}</span>{a}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="sec">
          <span className="gword" data-par="-0.12" aria-hidden="true">Skills</span>
          <div className="wrap">
            <h2 data-reveal>Skills</h2>
            <div className="cols">
              {data.skills.map((s, i) => (
                <div className="skill" key={s.id} data-tilt data-reveal="3d" style={{ ['--d' as any]: (i % 2) * 90 + 'ms' }}>
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                  <span className="label">{s.technologies.join(' · ')}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Certs items={data.certifications} />
        <CyberLab />

        <section id="contact" className="sec">
          <span className="gword" data-par="-0.12" aria-hidden="true">Hello</span>
          <div className="wrap">
            <h2 data-reveal>Contact</h2>
            <p className="bigline" data-reveal>Let’s build something that stays secure.</p>
            <div className="contact-grid">
              <div>
                <p className="muted" style={{ marginBottom: 22 }}>The quickest way to reach me is email. I usually reply within a couple of days.</p>
                <div className="dl">
                  <div><span className="label">Email</span><br /><a href={`mailto:${h.email}`}>{h.email}</a></div>
                  <div><span className="label">Phone</span><br /><a href={`tel:${h.phone.replace(/\s/g, '')}`}>{h.phone}</a></div>
                  {safeLink(h.linkedin) && <div><span className="label">LinkedIn</span><br /><a href={h.linkedin} target="_blank" rel="noopener noreferrer">{h.linkedin.replace(/^https?:\/\/(www\.)?/, '')}</a></div>}
                  <div><span className="label">Location</span><br />{h.location}</div>
                </div>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <span>© {new Date().getFullYear()} {h.name}</span>
          <span>ahamedbazil.com</span>
        </div>
      </footer>

      <AIChatbot data={data} />
    </>
  )
}

function Certs({ items }: { items: Data['certifications'] }) {
  const cats = ['All', ...Array.from(new Set(items.map(c => c.category)))]
  const [f, setF] = useState('All')
  const list = f === 'All' ? items : items.filter(c => c.category === f)
  return (
    <section id="certifications" className="sec">
      <span className="gword" data-par="-0.12" aria-hidden="true">Proof</span>
      <div className="wrap">
        <h2 data-reveal>Certifications</h2>
        <div className="filters">
          {cats.map(c => <button key={c} className={'chip' + (f === c ? ' on' : '')} onClick={() => setF(c)}>{c}</button>)}
        </div>
        <div className="cgrid">
          {list.map((c, i) => (
            <div key={c.id} className="cert" data-reveal="3d" data-tilt style={{ ['--d' as any]: (i % 3) * 80 + 'ms' }}>
              <span className="cn">{String(i + 1).padStart(2, '0')}</span>
              <strong>{c.image && /^https?:\/\//.test(c.image) && <img src={c.image} alt="" />}{c.name}</strong>
              <span className="tag">{c.category}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── Cyber Lab ──
type Game = 'password' | 'phishing' | 'cipher'
const GAMES: { id: Game; t: string; d: string }[] = [
  { id: 'password', t: 'Password strength', d: 'Check a password against common rules. Nothing is sent anywhere; it all runs in your browser.' },
  { id: 'phishing', t: 'Spot the phish', d: 'Four emails. Decide which are phishing and which are real.' },
  { id: 'cipher', t: 'Caesar cipher', d: 'Decode a few messages, or encode your own.' },
]

function CyberLab() {
  const [g, setG] = useState<Game | null>(null)
  return (
    <section id="lab" className="sec">
      <span className="gword" data-par="-0.12" aria-hidden="true">Lab</span>
      <div className="wrap">
        <h2 data-reveal>Cyber Lab</h2>
        <p className="muted" style={{ maxWidth: 600 }}>A few small interactive exercises. Pick one.</p>
        <div className="gcards" role="tablist">
          {GAMES.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={g === x.id} data-tilt data-reveal="3d" style={{ ['--d' as any]: i * 90 + 'ms' }} className={'gcard' + (g === x.id ? ' on' : '')} onClick={() => setG(g === x.id ? null : x.id)}>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <strong>{x.t}</strong>
              <em>{x.d}</em>
              <span className="go">{g === x.id ? 'Close' : 'Launch'} →</span>
            </button>
          ))}
        </div>
        {g && (
          <div className="panel">
            <h3>{GAMES.find(x => x.id === g)!.t}</h3>
            <p className="hint">{GAMES.find(x => x.id === g)!.d}</p>
            {g === 'password' && <PasswordGame />}
            {g === 'phishing' && <PhishingGame />}
            {g === 'cipher' && <CipherGame />}
          </div>
        )}
      </div>
    </section>
  )
}

function PasswordGame() {
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const checks: [string, boolean][] = [
    ['12 or more characters', pw.length >= 12],
    ['Uppercase letter', /[A-Z]/.test(pw)],
    ['Lowercase letter', /[a-z]/.test(pw)],
    ['Number', /[0-9]/.test(pw)],
    ['Symbol', /[^A-Za-z0-9]/.test(pw)],
    ['Not a common password', pw.length > 0 && !['password', '123456', 'qwerty', 'abc123', 'letmein', 'admin'].some(c => pw.toLowerCase().includes(c))],
  ]
  const score = checks.filter(c => c[1]).length
  const label = ['Very weak', 'Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'][score]
  const color = score <= 2 ? '#ff6b5e' : score <= 4 ? '#ffb454' : '#6fcf97'
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input className="field" style={{ flex: 1, minWidth: 180 }} type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} placeholder="Type a password" autoComplete="off" maxLength={128} aria-label="Password to check" />
        <button className="btn ghost" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
      </div>
      {pw && (
        <>
          <div className="meter"><div style={{ width: `${(score / 6) * 100}%`, background: color }} /></div>
          <p style={{ marginBottom: 12 }}><strong style={{ color }}>{label}</strong></p>
          <div className="checks">
            {checks.map(([k, v]) => <div key={k} className={v ? 'y' : 'n'}>{v ? '✓' : '–'} {k}</div>)}
          </div>
        </>
      )}
    </div>
  )
}

const EMAILS = [
  { from: 'security@paypa1.com', subject: 'Urgent: your account has been limited', body: 'Dear Customer, we detected suspicious activity. Click here immediately to verify your account or it will be suspended in 24 hours.', phish: true, why: 'The domain is "paypa1.com" with a number 1 in place of the letter L, and the message pushes you to act urgently.' },
  { from: 'noreply@github.com', subject: 'New sign-in from Chrome on Windows', body: 'A new sign-in to your GitHub account was detected. If this was you, no action is needed. If not, review your security settings.', phish: false, why: 'Correct domain, no pressure, and it asks for nothing beyond reviewing your own settings.' },
  { from: 'hr@company-payroll.net', subject: 'Action required: update your direct deposit', body: 'Hi Employee, please update your direct deposit details before Friday or your paycheck will be delayed. Click here to update.', phish: true, why: 'An unexpected payroll request from an unfamiliar domain. This is a common business email compromise pattern.' },
  { from: 'no-reply@microsoft.com', subject: 'Your Microsoft 365 subscription renews soon', body: 'Your subscription will renew automatically on the date shown in your account. Manage it at account.microsoft.com.', phish: false, why: 'Correct domain, no urgency, and it points you to the official site rather than a link in the email.' },
]

function PhishingGame() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const e = EMAILS[i]
  const answer = (p: boolean) => { if (pick !== null) return; setPick(p); if (p === e.phish) setScore(s => s + 1) }
  const next = () => { if (i < EMAILS.length - 1) { setI(i + 1); setPick(null) } else setDone(true) }
  const reset = () => { setI(0); setPick(null); setScore(0); setDone(false) }
  if (done) return (
    <div>
      <p style={{ fontFamily: 'var(--serif)', fontSize: '1.6rem', marginBottom: 12 }}>{score} of {EMAILS.length} correct</p>
      <button className="btn" onClick={reset}>Play again</button>
    </div>
  )
  return (
    <div>
      <div className="label" style={{ marginBottom: 10 }}>Email {i + 1} of {EMAILS.length}</div>
      <div className="mail">
        <span className="label">From</span><div className="mono" style={{ fontSize: '.88rem', marginBottom: 8, wordBreak: 'break-all' }}>{e.from}</div>
        <span className="label">Subject</span><div style={{ marginBottom: 10 }}>{e.subject}</div>
        <p className="muted">{e.body}</p>
      </div>
      {pick === null ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn ghost" onClick={() => answer(true)}>Phishing</button>
          <button className="btn ghost" onClick={() => answer(false)}>Legitimate</button>
        </div>
      ) : (
        <div>
          <p style={{ marginBottom: 6 }}><strong style={{ color: pick === e.phish ? 'var(--accent)' : 'var(--warn)' }}>{pick === e.phish ? 'Correct.' : 'Not quite.'}</strong> {e.why}</p>
          <button className="btn" style={{ marginTop: 10 }} onClick={next}>{i < EMAILS.length - 1 ? 'Next email' : 'See result'}</button>
        </div>
      )}
    </div>
  )
}

const shiftText = (t: string, s: number) => t.replace(/[a-z]/gi, c => {
  const b = c <= 'Z' ? 65 : 97
  return String.fromCharCode(((c.charCodeAt(0) - b + s + 26) % 26) + b)
})
const SECRETS = ['Khoor, Zruog!', 'Fdhvdu flskhu lv ixq!', 'Vhfxulwb lv hyhubzkhuh.', 'Hqfubswlrq surwhfwv gdwd.']

function CipherGame() {
  const [shift, setShift] = useState(3)
  const [mode, setMode] = useState<'decode' | 'encode'>('decode')
  const [idx, setIdx] = useState(0)
  const [text, setText] = useState('')
  const src = mode === 'decode' ? SECRETS[idx] : text
  const res = shiftText(src, mode === 'decode' ? -shift : shift)
  return (
    <div>
      <div className="tabs" style={{ marginTop: 0, marginBottom: 16 }}>
        {(['decode', 'encode'] as const).map(m => <button key={m} className={'chip' + (mode === m ? ' on' : '')} onClick={() => setMode(m)}>{m === 'decode' ? 'Decode' : 'Encode'}</button>)}
      </div>
      <label className="label" htmlFor="shift">Shift: {shift}</label>
      <input id="shift" type="range" min={1} max={25} value={shift} onChange={e => setShift(+e.target.value)} style={{ width: '100%', accentColor: '#ffb454', margin: '6px 0 16px' }} />
      {mode === 'decode' ? (
        <div className="tabs" style={{ marginTop: 0, marginBottom: 16 }}>
          {SECRETS.map((_, i) => <button key={i} className={'chip' + (idx === i ? ' on' : '')} onClick={() => setIdx(i)}>Message {i + 1}</button>)}
        </div>
      ) : (
        <input className="field" style={{ marginBottom: 16 }} value={text} onChange={e => setText(e.target.value)} placeholder="Text to encode" maxLength={200} aria-label="Text to encode" />
      )}
      <div className="two">
        <div><div className="label" style={{ marginBottom: 4 }}>{mode === 'decode' ? 'Encrypted' : 'Plain text'}</div><div className="out">{src || '—'}</div></div>
        <div><div className="label" style={{ marginBottom: 4 }}>{mode === 'decode' ? 'Decoded' : 'Encoded'}</div><div className="out">{res || '—'}</div></div>
      </div>
    </div>
  )
}

function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', message: '', website: '' })
  const [st, setSt] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const [err, setErr] = useState('')
  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault(); setSt('sending'); setErr('')
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      if (r.ok) { setSt('ok'); setF({ name: '', email: '', message: '', website: '' }) }
      else { const j = await r.json().catch(() => ({})); setErr(j.error || 'Could not send. Please try again.'); setSt('err') }
    } catch { setErr('Could not send. Please try again.'); setSt('err') }
  }
  if (st === 'ok') return (
    <div className="panel" style={{ marginTop: 0 }}>
      <h3>Thanks, message sent.</h3>
      <p className="hint">I will get back to you soon.</p>
      <button className="btn ghost" onClick={() => setSt('idle')}>Send another</button>
    </div>
  )
  return (
    <form className="form" onSubmit={submit}>
      <div className="row"><label htmlFor="cn">Name</label><input id="cn" className="field" required maxLength={80} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></div>
      <div className="row"><label htmlFor="ce">Email</label><input id="ce" className="field" type="email" required maxLength={120} value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
      <div className="row"><label htmlFor="cm">Message</label><textarea id="cm" className="field" required maxLength={3000} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} /></div>
      <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={e => setF({ ...f, website: e.target.value })} /></label></div>
      {st === 'err' && <div className="msg-err" role="alert">{err}</div>}
      <button className="btn" type="submit" disabled={st === 'sending'}>{st === 'sending' ? 'Sending…' : 'Send message'}</button>
    </form>
  )
}
