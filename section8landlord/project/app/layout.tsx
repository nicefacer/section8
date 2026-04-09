import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { Providers } from '@/components/providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'The Section 8 Landlord Cashflow Academy™ | Online Course Platform',
  description:
    'Master government-backed rental income through Section 8 real estate investing. Learn the systematic approach to building predictable, protected, scalable wealth.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    images: ['/og-image.png'],
  },
  metadataBase: new URL('https://section8landlordcourse.online'),
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={inter.className} suppressHydrationWarning>
        <Providers>{children}</Providers>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-WHBYXFCXFY"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-WHBYXFCXFY');
            gtag('config', 'AW-18050114530');
          `}
        </Script>
        <Script
          src="https://apps.abacus.ai/chatllm/appllm-lib.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}
