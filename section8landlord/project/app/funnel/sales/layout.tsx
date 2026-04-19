import type { Metadata } from 'next'
import Script from 'next/script'

export const metadata: Metadata = {
  title: 'Enroll Now — Section 8 Landlord Cashflow Academy™',
  description:
    'Enroll in the Section 8 Landlord Cashflow Academy and learn the exact systems to build government-backed rental income. Full curriculum, deal calculator, tenant screening templates, and HAP contract playbooks included.',
  keywords: [
    'Section 8 course',
    'Section 8 landlord training',
    'Section 8 investing course',
    'Housing Choice Voucher training',
    'Section 8 cashflow academy',
    'HAP contract course',
    'become a Section 8 landlord',
  ],
  alternates: {
    canonical: 'https://section8landlordcourse.online/funnel/sales',
  },
  openGraph: {
    type: 'website',
    url: 'https://section8landlordcourse.online/funnel/sales',
    title: 'Enroll Now — Section 8 Landlord Cashflow Academy™',
    description:
      'Master government-backed rental income. Full Section 8 investing curriculum, tools, and templates.',
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Enroll Now — Section 8 Landlord Cashflow Academy™',
    description:
      'Master government-backed rental income through the Section 8 investing system.',
    images: ['/og-image.png'],
  },
}

const courseJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'The Section 8 Landlord Cashflow Academy™',
  description:
    'A comprehensive online course teaching real estate investors how to build predictable, government-backed rental income through the Section 8 Housing Choice Voucher Program. Covers property selection, HUD Housing Quality Standards, PHA registration, Housing Assistance Payment contracts, tenant screening, inspections, and scaling a Section 8 portfolio.',
  url: 'https://section8landlordcourse.online/funnel/sales',
  inLanguage: 'en-US',
  educationalLevel: 'Professional',
  teaches: [
    'How to become a Section 8 landlord',
    'Section 8 property selection and deal analysis',
    'HUD Fair Market Rent and Payment Standard calculations',
    'Passing Housing Quality Standards (HQS) inspections',
    'Negotiating Housing Assistance Payment (HAP) contracts',
    'Section 8 tenant screening best practices',
    'Scaling a voucher-backed rental portfolio',
  ],
  provider: {
    '@type': 'Organization',
    name: 'Section 8 Landlord Cashflow Academy',
    sameAs: 'https://section8landlordcourse.online',
  },
  offers: {
    '@type': 'Offer',
    category: 'Online Course',
    availability: 'https://schema.org/InStock',
    priceCurrency: 'USD',
    url: 'https://section8landlordcourse.online/funnel/sales',
  },
  hasCourseInstance: {
    '@type': 'CourseInstance',
    courseMode: 'Online',
    courseWorkload: 'PT20H',
    inLanguage: 'en-US',
  },
}

const productJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'The Section 8 Landlord Cashflow Academy™',
  description:
    'Online course + toolkit for building government-backed Section 8 rental income.',
  brand: {
    '@type': 'Brand',
    name: 'Section 8 Landlord Cashflow Academy',
  },
  category: 'Online Education / Real Estate Investing Course',
  url: 'https://section8landlordcourse.online/funnel/sales',
  image: 'https://section8landlordcourse.online/og-image.png',
  offers: {
    '@type': 'Offer',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: 'https://section8landlordcourse.online/funnel/sales',
  },
}

export default function SalesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script
        id="ld-course"
        type="application/ld+json"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <Script
        id="ld-product"
        type="application/ld+json"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      {children}
    </>
  )
}
