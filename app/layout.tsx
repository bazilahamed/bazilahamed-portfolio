import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://ahamedbazil.com'),
  title: 'Ahamed Bazil | DevOps & Cybersecurity Lead',
  description: 'DevOps and cybersecurity lead based in Bahrain. Cloud security, infrastructure and automation.',
  openGraph: {
    title: 'Ahamed Bazil | DevOps & Cybersecurity Lead',
    description: 'DevOps and cybersecurity lead based in Bahrain.',
    url: 'https://ahamedbazil.com',
    type: 'website',
  },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('lock-seen'))document.documentElement.classList.add('seen')}catch(e){}" }} />
        <noscript><style>{'.lock{display:none!important}'}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  )
}
