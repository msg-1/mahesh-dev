import '@/styles/index.css'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { AppShell } from '@/components/navigation/AppShell'

// Self-hosted and preloaded, with a size-matched fallback, so text does not reflow when it arrives.
const albertSans = localFont({
  src: '../node_modules/@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-albert',
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
const description =
  'Mahesh is a full-stack software engineer building web applications, fintech products, backend APIs and practical AI-powered solutions.'

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: 'Mahesh | Full-Stack Software Engineer', template: '%s | MAHESH.DEV' },
  description,
  openGraph: {
    type: 'website',
    siteName: 'MAHESH.DEV',
    title: 'Mahesh | Full-Stack Software Engineer',
    description,
    images: siteUrl ? ['/og-image.jpg'] : undefined,
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#070B16', colorScheme: 'dark' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={albertSans.variable}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
