import type { Metadata, Viewport } from 'next'
import { Inter, Manrope } from 'next/font/google'
import { brand } from '@/config/site'
import './globals.css'

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: `${brand.name} — The Business Growth Experience | Gonda`,
  description: `${brand.tagline} ${brand.name} is a digital marketing and business growth agency in ${brand.location}: social media management, performance marketing, creative video production, brand and content strategy.`,
  openGraph: { title: `${brand.name} — ${brand.tagline}`, description: brand.central, type: 'website' },
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/favicon.svg` },
}

export const viewport: Viewport = { themeColor: '#000000', width: 'device-width', initialScale: 1 }

// Before paint: hide scroll-revealed text only when motion is on.
const motionScript = `(function(){try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]reduced=1/.test(location.search);document.documentElement.classList.add(r?'rm':'motion')}catch(e){document.documentElement.classList.add('motion')}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
