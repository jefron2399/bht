import React from 'react'
import type { Metadata } from 'next'
import './styles.css'

const title = 'BHT Hardware & Building Supplies | Maitland'
const description =
  'Browse hardware and building supplies, check availability, and send a request to BHT in Maitland, Cape Town.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'BHT Hardware & Building Supplies | Maitland',
    template: '%s | BHT Hardware',
  },
  description,
  keywords: [
    'hardware store',
    'building supplies',
    'Maitland hardware',
    'Cape Town hardware',
    'cement',
    'bricks',
    'tools',
    'plumbing supplies',
    'electrical hardware',
    'paint',
  ],
  authors: [{ name: 'BHT Hardware' }],
  icons: { icon: '/bht/icon.svg' },
  openGraph: {
    title,
    description,
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    siteName: 'BHT Hardware & Building Supplies',
    locale: 'en_ZA',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title, description },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-950 antialiased">
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3"
          href="#root"
        >
          Skip to content
        </a>
        <div id="root" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  )
}
