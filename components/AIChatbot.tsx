'use client'
import { useEffect, useRef, useState } from 'react'
import type { Data } from './Portfolio'

type Msg = { role: 'user' | 'assistant'; content: string }

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+&.\s]/g, ' ').replace(/\s+/g, ' ').trim()

// Each intent has weighted keywords. The highest total score wins; nothing
// matches on single generic words like "good" or "work" on their own.
const INTENTS: { id: string; kw: [string, number][] }[] = [
  { id: 'greet', kw: [['hello', 3], ['hi', 3], ['hey', 3], ['good morning', 3], ['good evening', 3], ['good afternoon', 3], ['salam', 3], ['hola', 2]] },
  { id: 'thanks', kw: [['thanks', 3], ['thank you', 3], ['cheers', 2], ['great', 1], ['awesome', 1]] },
  { id: 'who', kw: [['who is', 4], ['who are', 4], ['about', 1], ['introduce', 3], ['yourself', 2], ['tell me about', 1], ['bazil', 2], ['background', 2], ['summary', 2]] },
  { id: 'role', kw: [['role', 3], ['job', 3], ['title', 3], ['position', 3], ['current', 2], ['do for a living', 3], ['what does he do', 3], ['what do you do', 3], ['lead', 2], ['devops', 3], ['occupation', 3]] },
  { id: 'exp', kw: [['experience', 4], ['years', 2], ['career', 3], ['worked', 2], ['employer', 3], ['company', 3], ['responsibilit', 3], ['history', 2], ['veuz', 3]] },
  { id: 'skills', kw: [['skill', 4], ['expertise', 3], ['good at', 3], ['technolog', 3], ['tools', 3], ['stack', 3], ['specialis', 3], ['strengths', 3], ['know', 1]] },
  { id: 'cloud', kw: [['azure', 4], ['aws', 4], ['cloud', 3], ['entra', 3], ['intune', 3], ['microsoft 365', 3], ['m365', 3], ['google workspace', 3], ['oracle', 2]] },
  { id: 'network', kw: [['network', 3], ['firewall', 4], ['fortigate', 4], ['sophos', 3], ['vpn', 3], ['ipsec', 3], ['router', 2], ['switch', 2], ['load balancer', 3], ['ccnp', 3]] },
  { id: 'security', kw: [['security', 2], ['siem', 4], ['edr', 4], ['xdr', 4], ['ndr', 3], ['threat', 3], ['vulnerab', 4], ['incident', 3], ['endpoint', 3], ['kaspersky', 3], ['symantec', 3], ['cybersecurity', 3]] },
  { id: 'devops', kw: [['devops', 3], ['automation', 3], ['ci/cd', 4], ['hosting', 3], ['server', 3], ['backup', 3], ['monitoring', 3], ['migration', 3], ['automate', 3], ['deploy', 3], ['ci/cd', 4], ['pipeline', 3], ['odoo', 3], ['erp', 3]] },
  { id: 'certs', kw: [['certif', 5], ['cissp', 4], ['credential', 3], ['qualification', 3], ['course', 2], ['training', 2], ['degree', 2], ['education', 3]] },
  { id: 'contact', kw: [['contact', 4], ['email', 4], ['phone', 4], ['call', 2], ['reach', 3], ['linkedin', 4], ['get in touch', 4], ['number', 2], ['message', 2]] },
  { id: 'hire', kw: [['hire', 4], ['hiring', 4], ['available', 3], ['opportunit', 3], ['freelance', 3], ['consult', 3], ['open to', 3], ['recruit', 3], ['job offer', 3]] },
  { id: 'where', kw: [['where', 2], ['location', 4], ['based', 3], ['bahrain', 4], ['country', 3], ['live', 2], ['city', 2]] },
  { id: 'lab', kw: [['game', 4], ['lab', 4], ['play', 3], ['quiz', 3], ['cipher', 3], ['phishing', 3], ['password', 3], ['interactive', 3]] },
  { id: 'resume', kw: [['resume', 4], ['cv', 4], ['curriculum', 3], ['download', 2]] },
]

const SUGGEST = ['What does he do?', 'Skills', 'Certifications', 'How to contact?']

function answer(q: string, d: Data): string {
  const n = ' ' + norm(q) + ' '
  if (!n.trim()) return 'Ask me about Bazil’s role, skills, certifications or how to reach him.'
  const e = d.experience[0]
  const h = d.hero

  let best = '', top = 0
  for (const it of INTENTS) {
    let s = 0
    for (const [k, w] of it.kw) {
      // short keywords must match as whole words; longer stems may match inside a word
      const hit = k.length <= 3 ? n.includes(' ' + k + ' ') : n.includes(k)
      if (hit) s += w
    }
    if (s > top) { top = s; best = it.id }
  }
  if (top < 2) {
    return `I can answer questions about ${h.name.split(' ')[0]}’s role, experience, skills, certifications and contact details. Try one of the suggestions below, or email ${h.email}.`
  }

  switch (best) {
    case 'greet': return `Hello. I am the assistant for ${h.name}’s portfolio. Ask me about his role, skills, certifications or how to get in touch.`
    case 'thanks': return 'You are welcome. Anything else you would like to know?'
    case 'who': return `${h.name} is a ${h.title} based in ${h.location}. ${h.bio}`
    case 'role': return `${h.name} is currently ${e.title} at ${e.company}, ${e.location}, since ${e.period.split('-')[0].trim()}.`
    case 'exp': return `${e.title} at ${e.company} (${e.period}).\n\n${e.description}\n\nMain areas:\n• ${e.achievements.slice(0, 5).join('\n• ')}\n\nThe full list is in the Experience section.`
    case 'skills': return `Main areas:\n${d.skills.map(s => '• ' + s.title).join('\n')}\n\nAsk about cloud, networking, security tooling or DevOps for more detail.`
    case 'cloud': return `Cloud and identity: Microsoft Azure (Entra ID, Intune), Microsoft 365, Google Workspace, with working knowledge of AWS. He designs and runs these environments, including access management, security policies and tenant hardening.`
    case 'network': return `Networking: Sophos and FortiGate firewalls, IPSec site-to-site VPNs, routers, switches and load balancers. He also holds CCNP.`
    case 'security': return `Security: SIEM, NDR, IDR and DRP tooling, EDR/XDR (Kaspersky, Symantec, Sophos), vulnerability assessment and scanning, and follow-through on remediation.`
    case 'devops': return `On the DevOps side he hosts and runs production platforms on AWS, Oracle Cloud, DigitalOcean and Contabo, builds CI/CD pipelines, sets up monitoring, backups and restores, and migrates workloads between providers. He also administers Linux servers and Odoo ERP.`
    case 'certs': {
      const names = d.certifications.map(c => c.name)
      return `${names.length} certifications and courses, including:\n• ${names.slice(0, 6).join('\n• ')}\n\nSee the Certifications section for the full list.`
    }
    case 'contact': return `Email: ${h.email}\nPhone: ${h.phone}\nLinkedIn: ${h.linkedin}\n\nYou can also use the contact form on this page.`
    case 'hire': return `Best way to discuss an opportunity is email: ${h.email}, or the contact form below. Please include a few lines about the role.`
    case 'where': return `He is based in ${h.location}.`
    case 'lab': return 'The Cyber Lab section has three small exercises: a password strength check, a phishing spot-the-difference quiz and a Caesar cipher tool.'
    case 'resume': return h.resumeUrl ? `The résumé link is at the top of the page.` : `For a copy of the résumé, please email ${h.email}.`
  }
  return 'Could you rephrase that?'
}

export default function AIChatbot({ data }: { data: Data }) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'assistant', content: `Hi, I can answer questions about ${data.hero.name.split(' ')[0]}’s role, skills, certifications and contact details.` },
  ])
  const logRef = useRef<HTMLDivElement>(null)
  const last = useRef(0)

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }) }, [msgs, open])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const send = (text: string) => {
    const t = text.trim().slice(0, 300)
    if (!t) return
    const now = Date.now()
    if (now - last.current < 400) return
    last.current = now
    setMsgs(m => [...m.slice(-40), { role: 'user', content: t }, { role: 'assistant', content: answer(t, data) }])
    setInput('')
  }

  if (!open) return <button className="cb-btn" onClick={() => setOpen(true)} aria-label="Open chat assistant">Ask a question</button>

  return (
    <div className="cb-win" role="dialog" aria-label="Portfolio assistant">
      <div className="cb-head">
        <strong>Ask about {data.hero.name.split(' ')[0]}</strong>
        <button className="cb-x" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
      </div>
      <div className="cb-log" ref={logRef} aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={'cb-m ' + (m.role === 'user' ? 'me' : 'bot')}>{m.content}</div>)}
      </div>
      <div className="cb-sugg">
        {SUGGEST.map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}
      </div>
      <form className="cb-form" onSubmit={e => { e.preventDefault(); send(input) }}>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type a question" maxLength={300} aria-label="Your question" />
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
