'use client'

import Link from 'next/link'
import { Shield, ArrowLeft } from 'lucide-react'
import { PageViewTracker } from '@/components/page-view-tracker'

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageViewTracker pageType="privacy" pageName="Privacy Policy" />
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center text-yellow-400 hover:text-yellow-300 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <div className="bg-slate-800 rounded-lg p-8 md:p-12 border border-slate-700">
            <div className="flex items-center gap-4 mb-8">
              <Shield className="w-12 h-12 text-yellow-400" />
              <div>
                <h1 className="text-4xl font-black text-white">Privacy Policy</h1>
                <p className="text-slate-400 text-sm mt-1">Last Updated: January 9, 2026</p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none space-y-6 text-slate-300">
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
                <p>
                  The Section 8 Landlord Cashflow Academy™ ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, purchase our courses, or use our services.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">2. Information We Collect</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Personal Information</h3>
                <p>We collect personal information that you voluntarily provide to us when you:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Register for an account</li>
                  <li>Purchase a course or service</li>
                  <li>Subscribe to our newsletter</li>
                  <li>Participate in community discussions</li>
                  <li>Contact customer support</li>
                  <li>Submit a deal for review</li>
                </ul>
                
                <p className="mt-4">This information may include:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Full name</li>
                  <li>Email address</li>
                  <li>Phone number</li>
                  <li>Billing address</li>
                  <li>Payment information (processed securely through third-party payment processors)</li>
                  <li>Profile information and preferences</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Automatically Collected Information</h3>
                <p>When you access our platform, we automatically collect:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>IP address and device information</li>
                  <li>Browser type and version</li>
                  <li>Operating system</li>
                  <li>Pages visited and time spent on pages</li>
                  <li>Referring website addresses</li>
                  <li>Course progress and completion data</li>
                  <li>Quiz results and performance metrics</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Cookies and Tracking Technologies</h3>
                <p>
                  We use cookies, web beacons, and similar tracking technologies to track activity on our platform and store certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Your Information</h2>
                <p>We use the information we collect to:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Provide, operate, and maintain our educational services</li>
                  <li>Process your transactions and manage your account</li>
                  <li>Send you course updates, certificates, and administrative information</li>
                  <li>Respond to your comments, questions, and customer service requests</li>
                  <li>Analyze usage patterns to improve our courses and platform</li>
                  <li>Send you marketing and promotional communications (with your consent)</li>
                  <li>Monitor and prevent fraud, unauthorized access, or illegal activity</li>
                  <li>Comply with legal obligations</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">4. Information Sharing and Disclosure</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">We may share your information with:</h3>
                
                <p><strong>Service Providers:</strong> Third-party vendors who perform services on our behalf, including:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                  <li>Payment processors (dodo.pe and other payment gateways)</li>
                  <li>Email service providers</li>
                  <li>Hosting and infrastructure providers (AWS, Vercel)</li>
                  <li>Analytics providers (Google Analytics, etc.)</li>
                  <li>Customer support platforms</li>
                </ul>

                <p><strong>Legal Requirements:</strong> We may disclose your information if required by law, court order, or to protect our rights, property, or safety.</p>

                <p className="mt-4"><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets, your information may be transferred to the acquiring entity.</p>

                <p className="mt-4"><strong>With Your Consent:</strong> We may share your information for any other purpose with your explicit consent.</p>

                <p className="mt-4 font-semibold text-white">We do NOT sell your personal information to third parties.</p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">5. Data Security</h2>
                <p>
                  We implement appropriate technical and organizational security measures to protect your personal information, including:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>SSL/TLS encryption for data transmission</li>
                  <li>Secure password hashing (bcrypt)</li>
                  <li>Regular security audits and updates</li>
                  <li>Access controls and authentication</li>
                  <li>Secure database storage with AWS RDS</li>
                </ul>
                <p className="mt-4">
                  However, no method of transmission over the Internet or electronic storage is 100% secure. While we strive to protect your personal information, we cannot guarantee absolute security.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">6. Your Privacy Rights</h2>
                <p>Depending on your location, you may have the following rights:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Access:</strong> Request a copy of the personal information we hold about you</li>
                  <li><strong>Correction:</strong> Request correction of inaccurate or incomplete information</li>
                  <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                  <li><strong>Data Portability:</strong> Request transfer of your data to another service</li>
                  <li><strong>Opt-Out:</strong> Unsubscribe from marketing communications</li>
                  <li><strong>Object:</strong> Object to processing of your personal information</li>
                </ul>
                <p className="mt-4">
                  To exercise these rights, contact us at <a href="mailto:privacy@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">privacy@mail.section8landlordcourse.online</a>
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">7. Third-Party Links</h2>
                <p>
                  Our platform may contain links to third-party websites and services. We are not responsible for the privacy practices of these third parties. We encourage you to read their privacy policies before providing any information.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">8. Children's Privacy</h2>
                <p>
                  Our services are not intended for individuals under the age of 18. We do not knowingly collect personal information from children. If you become aware that a child has provided us with personal information, please contact us immediately.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">9. International Data Transfers</h2>
                <p>
                  Your information may be transferred to and processed in countries other than your country of residence. These countries may have data protection laws that are different from the laws of your country. We take appropriate measures to ensure your data is protected in accordance with this Privacy Policy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">10. Data Retention</h2>
                <p>
                  We retain your personal information for as long as necessary to fulfill the purposes outlined in this Privacy Policy, unless a longer retention period is required or permitted by law. When we no longer need your information, we will securely delete or anonymize it.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">11. Changes to This Privacy Policy</h2>
                <p>
                  We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. Your continued use of our services after changes are posted constitutes your acceptance of the updated Privacy Policy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">12. Contact Us</h2>
                <p>If you have questions about this Privacy Policy or our privacy practices, contact us at:</p>
                <div className="bg-slate-900 p-4 rounded-lg mt-4">
                  <p><strong>The Section 8 Landlord Cashflow Academy™</strong></p>
                  <p>Email: <a href="mailto:privacy@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">privacy@mail.section8landlordcourse.online</a></p>
                  <p>Support: <a href="mailto:support@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">support@mail.section8landlordcourse.online</a></p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
