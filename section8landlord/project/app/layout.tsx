import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { Providers } from '@/components/providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'The Section 8 Landlord Cashflow Academy™ | Online Course Platform',
    template: '%s | Section 8 Landlord Cashflow Academy',
  },
  description:
    'Master government-backed rental income through Section 8 real estate investing. Learn the systematic approach to building predictable, protected, scalable wealth.',
  keywords: [
    'Section 8 landlord',
    'Section 8 investing',
    'Housing Choice Voucher',
    'HUD rental program',
    'government-backed rental income',
    'Section 8 course',
    'Section 8 cash flow',
    'HAP contract',
    'HQS inspection',
    'rental property investing',
  ],
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    siteName: 'Section 8 Landlord Cashflow Academy',
    url: 'https://section8landlordcourse.online',
    title: 'The Section 8 Landlord Cashflow Academy™',
    description:
      'Master government-backed rental income through Section 8 real estate investing.',
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Section 8 Landlord Cashflow Academy™',
    description:
      'Master government-backed rental income through Section 8 real estate investing.',
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: 'https://section8landlordcourse.online',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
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
      <head>
        {/* Organization + WebSite JSON-LD (site-wide) */}
        <Script
          id="ld-organization"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Section 8 Landlord Cashflow Academy',
              alternateName: 'The Section 8 Landlord Cashflow Academy',
              url: 'https://section8landlordcourse.online',
              logo: 'https://section8landlordcourse.online/section8logo.png',
              description:
                'Online education platform teaching real estate investors how to build government-backed rental income through the Section 8 Housing Choice Voucher Program.',
              sameAs: [],
            }),
          }}
        />
        <Script
          id="ld-website"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'Section 8 Landlord Cashflow Academy',
              url: 'https://section8landlordcourse.online',
              inLanguage: 'en-US',
              potentialAction: {
                '@type': 'SearchAction',
                target: 'https://section8landlordcourse.online/blog?q={search_term_string}',
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
      </head>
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
