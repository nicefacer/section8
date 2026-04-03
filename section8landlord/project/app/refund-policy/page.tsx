'use client'

import Link from 'next/link'
import { DollarSign, ArrowLeft } from 'lucide-react'
import { PageViewTracker } from '@/components/page-view-tracker'

export default function RefundPolicyPage() {
  return (
    <>
      <PageViewTracker pageType="refund-policy" pageName="Refund Policy" />
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center text-yellow-400 hover:text-yellow-300 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <div className="bg-slate-800 rounded-lg p-8 md:p-12 border border-slate-700">
            <div className="flex items-center gap-4 mb-8">
              <DollarSign className="w-12 h-12 text-yellow-400" />
              <div>
                <h1 className="text-4xl font-black text-white">Refund Policy</h1>
                <p className="text-slate-400 text-sm mt-1">Last Updated: January 9, 2026</p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none space-y-6 text-slate-300">
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">90-Day Risk-Free Money-Back Guarantee</h2>
                <p className="text-lg">
                  At The Section 8 Landlord Cashflow Academy™, we stand behind the quality and value of our educational content. We offer a comprehensive 90-Day Money-Back Guarantee to give you peace of mind when investing in your real estate education.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">How Our Guarantee Works</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Eligibility Requirements</h3>
                <p>To qualify for a full refund, you must meet ALL of the following criteria:</p>
                <ul className="list-disc pl-6 space-y-3 mt-4">
                  <li>
                    <strong className="text-white">Course Completion:</strong> You must have completed at least 80% of the course modules and lessons. This ensures you've genuinely engaged with the material.
                  </li>
                  <li>
                    <strong className="text-white">Tool Usage:</strong> You must have accessed and used the provided tools, including the Deal Calculator, templates, and other downloadable resources.
                  </li>
                  <li>
                    <strong className="text-white">Good Faith Effort:</strong> You must have made a good-faith effort to implement the strategies taught in the course. This means actively applying what you've learned, not just watching videos.
                  </li>
                  <li>
                    <strong className="text-white">Timeline:</strong> Your refund request must be submitted within 90 days of your original purchase date.
                  </li>
                  <li>
                    <strong className="text-white">First-Time Refund:</strong> You must not have previously received a refund for this course.
                  </li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Why These Requirements?</h3>
                <p>
                  We require course completion and tool usage to ensure you've given the system a fair chance. Many students feel uncertain at first but achieve breakthrough results after fully engaging with the content. We want to make sure you've experienced the complete value of the course before deciding it's not for you.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">Situations NOT Eligible for Refund</h2>
                <p>Refunds will NOT be granted in the following circumstances:</p>
                
                <div className="space-y-4 mt-4">
                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-white mb-2">❌ Incomplete Course Participation</h4>
                    <p className="text-sm">
                      If you've completed less than 80% of the course content, you haven't given the system a full opportunity to work for you.
                    </p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-white mb-2">❌ Terms of Service Violations</h4>
                    <p className="text-sm">
                      Account sharing, unauthorized distribution of course materials, or any violation of our Terms & Conditions will disqualify you from receiving a refund.
                    </p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-white mb-2">❌ After the 90-Day Window</h4>
                    <p className="text-sm">
                      Refund requests submitted more than 90 days after purchase will not be honored. We provide a generous 3-month window, but we must enforce this deadline.
                    </p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-white mb-2">❌ Changed Your Mind Without Engagement</h4>
                    <p className="text-sm">
                      If you haven't completed the course or used the tools, we cannot process a refund. You must give the system a fair chance.
                    </p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-white mb-2">❌ Previous Refund Recipients</h4>
                    <p className="text-sm">
                      If you've already received a refund for this course in the past, you are not eligible for another refund on a repurchase.
                    </p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-white mb-2">❌ External Factors Beyond Our Control</h4>
                    <p className="text-sm">
                      Market conditions, personal financial situations, inability to secure financing, or other external factors are not grounds for a refund. The course teaches strategies; implementation is your responsibility.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">How to Request a Refund</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Step-by-Step Process</h3>
                <ol className="list-decimal pl-6 space-y-4 mt-4">
                  <li>
                    <strong className="text-white">Send an Email:</strong> Contact us at <a href="mailto:support@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">support@mail.section8landlordcourse.online</a> with the subject line "Refund Request - [Your Name]"
                  </li>
                  <li>
                    <strong className="text-white">Include Required Information:</strong>
                    <ul className="list-disc pl-6 mt-2 space-y-2 text-sm">
                      <li>Your full name and email address used for registration</li>
                      <li>Order/Transaction ID from your purchase confirmation</li>
                      <li>Purchase date</li>
                      <li>Brief explanation of why you're requesting a refund (1-2 paragraphs)</li>
                      <li>Confirmation that you've completed 80%+ of the course</li>
                      <li>Description of which tools you used and strategies you implemented</li>
                    </ul>
                  </li>
                  <li>
                    <strong className="text-white">Allow Review Time:</strong> We will review your request within 3-5 business days
                  </li>
                  <li>
                    <strong className="text-white">Verification:</strong> We may verify your course completion percentage and tool usage through our system logs
                  </li>
                  <li>
                    <strong className="text-white">Decision Notification:</strong> You will receive an email with our decision
                  </li>
                </ol>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">Refund Processing</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Timeline</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Approved refunds are processed within 7-10 business days</li>
                  <li>Refunds are issued to the original payment method used for purchase</li>
                  <li>Depending on your bank or credit card company, it may take an additional 3-5 business days for the refund to appear in your account</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Access Termination</h3>
                <p>
                  Upon approval of your refund, your access to the course platform will be immediately terminated. This includes:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>Loss of access to all video modules and lessons</li>
                  <li>Loss of access to the community forums and discussions</li>
                  <li>Loss of access to downloadable resources and tools</li>
                  <li>Revocation of any certificates earned</li>
                  <li>Removal from exclusive member updates and communications</li>
                </ul>

                <p className="mt-4 font-semibold text-yellow-400">
                  Important: Once a refund is processed, you will not be able to re-access the course materials, even if you have downloaded some resources.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">Partial Refunds</h2>
                <p>
                  We do not offer partial refunds. Our guarantee is all-or-nothing. Either you receive a full 100% refund (if eligible) or no refund at all.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">Chargebacks and Payment Disputes</h2>
                <p className="font-semibold text-white">
                  Important Notice About Chargebacks:
                </p>
                <p className="mt-2">
                  If you file a chargeback or payment dispute with your credit card company or payment processor BEFORE contacting us for a refund, we consider this a violation of our Terms of Service. Chargebacks:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li>Result in immediate account termination</li>
                  <li>May result in legal action to recover costs and damages</li>
                  <li>Will disqualify you from any future participation in our programs</li>
                  <li>May be reported to fraud prevention databases</li>
                </ul>
                <p className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-white">
                  <strong>Please Note:</strong> We have a fair and generous refund policy. There is no need to file a chargeback. Simply email us at support@mail.section8landlordcourse.online and we will work with you in good faith.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">Questions About Refunds?</h2>
                <p>
                  If you have questions about our refund policy or want to discuss your eligibility before requesting a refund, please contact our support team:
                </p>
                <div className="bg-slate-900 p-4 rounded-lg mt-4">
                  <p><strong>The Section 8 Landlord Cashflow Academy™ Support</strong></p>
                  <p>Email: <a href="mailto:support@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">support@mail.section8landlordcourse.online</a></p>
                  <p className="mt-2 text-sm text-slate-400">Response Time: Within 24-48 hours</p>
                </div>
              </section>

              <section className="bg-green-500/10 border border-green-500/30 rounded-lg p-6 mt-8">
                <h3 className="text-xl font-bold text-green-400 mb-3">Our Commitment to You</h3>
                <p className="text-white">
                  We believe in the value of our course and the results it can deliver when applied correctly. Our 90-Day Guarantee demonstrates our confidence in The Section 8 Landlord Cashflow Academy™ system. We want you to succeed, and we're here to support you every step of the way.
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
