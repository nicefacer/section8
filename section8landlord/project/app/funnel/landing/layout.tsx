import type { Metadata } from 'next'
import Script from 'next/script'

export const metadata: Metadata = {
  title: 'Section 8 Landlord Cashflow Academy™ — Government-Backed Rental Income',
  description:
    'Learn how to build predictable, government-backed rental income with the Section 8 Landlord Cashflow Academy. Step-by-step system for property selection, PHA registration, HQS inspections, and HAP contracts.',
  keywords: [
    'Section 8 landlord',
    'Section 8 rental income',
    'Housing Choice Voucher program',
    'government-backed rent',
    'Section 8 investing',
    'how to become a Section 8 landlord',
  ],
  alternates: {
    canonical: 'https://section8landlordcourse.online/funnel/landing',
  },
  openGraph: {
    type: 'website',
    url: 'https://section8landlordcourse.online/funnel/landing',
    title: 'Section 8 Landlord Cashflow Academy™',
    description:
      'Build predictable, government-backed rental income through the Section 8 voucher program.',
    images: ['/og-image.png'],
  },
}

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is a Section 8 landlord?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A Section 8 landlord rents property to tenants who hold Housing Choice Vouchers issued by the U.S. Department of Housing and Urban Development (HUD). The local Public Housing Authority pays a significant portion of the rent directly to the landlord each month, typically 70%–100%, while the tenant pays the remainder.',
      },
    },
    {
      '@type': 'Question',
      name: 'How much does Section 8 pay landlords?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Section 8 pays landlords based on the local Payment Standard set by the Public Housing Authority, which is typically 90%–110% of HUD Fair Market Rent for the area. Maximum Contract Rent = Payment Standard − Utility Allowance.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long does it take to become a Section 8 landlord?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Most landlords complete the full Section 8 onboarding process — PHA registration, HQS inspection, HAP contract signing, and first payment — within 30 to 60 days.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is Section 8 rental income guaranteed?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The portion of rent paid by the Public Housing Authority is backed by the federal government and is generally paid on time each month via direct deposit. The tenant-paid portion is not guaranteed, but typically represents a small fraction of total rent.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does the Section 8 Landlord Cashflow Academy teach beginners?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. The Academy teaches the full end-to-end system for beginners — from identifying eligible properties and registering with the PHA, to passing HQS inspections, screening voucher tenants, and scaling into multiple units.',
      },
    },
  ],
}

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script
        id="ld-faq-landing"
        type="application/ld+json"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {children}
    </>
  )
}
