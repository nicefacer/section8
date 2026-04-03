'use client'

import Link from 'next/link'
import { Cookie, ArrowLeft, Shield, Eye, Target, Settings, Lock } from 'lucide-react'
import { PageViewTracker } from '@/components/page-view-tracker'

export default function CookiePolicyPage() {
  return (
    <>
      <PageViewTracker pageType="cookie-policy" pageName="Cookie Policy" />
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center text-yellow-400 hover:text-yellow-300 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <div className="bg-slate-800 rounded-lg p-8 md:p-12 border border-slate-700">
            <div className="flex items-center gap-4 mb-8">
              <Cookie className="w-12 h-12 text-yellow-400" />
              <div>
                <h1 className="text-4xl font-black text-white">Cookie Policy</h1>
                <p className="text-slate-400 text-sm mt-1">Last Updated: March 30, 2026</p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none space-y-6 text-slate-300">
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
                <p>
                  The Section 8 Landlord Cashflow Academy™ ("we," "our," or "us") uses cookies and similar tracking technologies to enhance your experience on our website, analyze traffic, and personalize content. This Cookie Policy explains what cookies are, how we use them, and your choices regarding their use.
                </p>
                <p className="mt-4">
                  By using our website, you consent to the use of cookies as described in this policy, in accordance with our Privacy Policy and applicable laws.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">2. What Are Cookies?</h2>
                <p>
                  Cookies are small text files that are stored on your device (computer, tablet, or mobile) when you visit a website. They allow the website to remember your actions and preferences over time, which enables us to provide a more personalized and efficient experience.
                </p>
                <p className="mt-4">
                  Cookies can be categorized based on their function and duration:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li><strong>Session Cookies:</strong> Temporary cookies that expire when you close your browser</li>
                  <li><strong>Persistent Cookies:</strong> Remain on your device for a specified period or until deleted</li>
                  <li><strong>First-Party Cookies:</strong> Set by the website you're visiting</li>
                  <li><strong>Third-Party Cookies:</strong> Set by external services integrated into our website</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Cookies</h2>
                
                <div className="space-y-6">
                  <div className="bg-slate-900 p-6 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-3">
                      <Lock className="w-6 h-6 text-green-400" />
                      <h3 className="text-xl font-semibold text-white">Essential Cookies</h3>
                    </div>
                    <p className="mb-3">These cookies are strictly necessary for the website to function properly and cannot be disabled in our systems.</p>
                    <div className="space-y-2">
                      <div><strong>Purpose:</strong></div>
                      <ul className="list-disc pl-6 space-y-1 text-sm">
                        <li>Maintain user authentication and session management</li>
                        <li>Enable secure access to member areas and course content</li>
                        <li>Process payments and transactions securely</li>
                        <li>Prevent fraudulent activities and protect user data</li>
                        <li>Remember your cookie consent preferences</li>
                      </ul>
                      <div className="mt-3"><strong>Legal Basis:</strong> Legitimate interest for website functionality and security</div>
                      <div><strong>Retention:</strong> Session duration or as required for functionality</div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-6 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-3">
                      <Eye className="w-6 h-6 text-blue-400" />
                      <h3 className="text-xl font-semibold text-white">Analytics Cookies</h3>
                    </div>
                    <p className="mb-3">These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.</p>
                    <div className="space-y-2">
                      <div><strong>Purpose:</strong></div>
                      <ul className="list-disc pl-6 space-y-1 text-sm">
                        <li>Analyze website traffic and user behavior patterns</li>
                        <li>Measure the effectiveness of our content and marketing campaigns</li>
                        <li>Identify popular pages and features to improve user experience</li>
                        <li>Track conversion rates and sales funnel performance</li>
                        <li>Monitor website performance and technical issues</li>
                      </ul>
                      <div className="mt-3"><strong>Services Used:</strong> Google Analytics, Google Tag Manager</div>
                      <div><strong>Legal Basis:</strong> Legitimate interest for website optimization</div>
                      <div><strong>Retention:</strong> 26 months (Google Analytics default)</div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-6 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-3">
                      <Target className="w-6 h-6 text-purple-400" />
                      <h3 className="text-xl font-semibold text-white">Marketing Cookies</h3>
                    </div>
                    <p className="mb-3">These cookies are used to deliver advertisements that are relevant to you and your interests.</p>
                    <div className="space-y-2">
                      <div><strong>Purpose:</strong></div>
                      <ul className="list-disc pl-6 space-y-1 text-sm">
                        <li>Personalize advertisements based on your browsing behavior</li>
                        <li>Limit how many times you see an advertisement</li>
                        <li>Measure the effectiveness of advertising campaigns</li>
                        <li>Enable cross-platform marketing and retargeting</li>
                        <li>Track conversions from marketing channels</li>
                      </ul>
                      <div className="mt-3"><strong>Services Used:</strong> Google Ads, Facebook Pixel, other advertising platforms</div>
                      <div><strong>Legal Basis:</strong> Consent</div>
                      <div><strong>Retention:</strong> Varies by platform (typically 30-180 days)</div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-6 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-3">
                      <Settings className="w-6 h-6 text-yellow-400" />
                      <h3 className="text-xl font-semibold text-white">Functional Cookies</h3>
                    </div>
                    <p className="mb-3">These cookies enable enhanced functionality and personalization, such as videos and live chats.</p>
                    <div className="space-y-2">
                      <div><strong>Purpose:</strong></div>
                      <ul className="list-disc pl-6 space-y-1 text-sm">
                        <li>Remember your preferences and settings</li>
                        <li>Enable live chat functionality with support</li>
                        <li>Provide interactive content and multimedia features</li>
                        <li>Store language and region preferences</li>
                        <li>Enable social media integration and sharing</li>
                      </ul>
                      <div className="mt-3"><strong>Services Used:</strong> Live chat widgets, video players, social media plugins</div>
                      <div><strong>Legal Basis:</strong> Consent</div>
                      <div><strong>Retention:</strong> Until user clears preferences or 1 year</div>
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">4. Third-Party Cookies</h2>
                <p>
                  Our website integrates with various third-party services that may set their own cookies. These third parties include:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li><strong>Google LLC:</strong> Analytics, advertising, and optimization services</li>
                  <li><strong>Meta Platforms, Inc.:</strong> Social media integration and advertising</li>
                  <li><strong>Payment Processors:</strong> Secure payment processing (dodo.pe, Stripe)</li>
                  <li><strong>Live Chat Providers:</strong> Customer support and communication</li>
                  <li><strong>Video Hosting Platforms:</strong> Educational content delivery</li>
                </ul>
                <p className="mt-4">
                  We encourage you to review the privacy policies of these third parties to understand their cookie practices. We are not responsible for the privacy practices of third-party services.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">5. Your Cookie Choices</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Managing Your Preferences</h3>
                <p>You have several options to control cookie usage:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li><strong>Cookie Banner:</strong> Use our consent banner to accept or reject non-essential cookies</li>
                  <li><strong>Browser Settings:</strong> Configure your browser to accept, reject, or delete cookies</li>
                  <li><strong>Browser Extensions:</strong> Install cookie management extensions for granular control</li>
                  <li><strong>Device Settings:</strong> Adjust privacy settings on your mobile device</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Impact of Rejecting Cookies</h3>
                <p>Please note that:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li>Essential cookies cannot be disabled as they are required for website functionality</li>
                  <li>Rejecting analytics cookies may limit our ability to improve user experience</li>
                  <li>Rejecting marketing cookies may result in less relevant advertisements</li>
                  <li>Rejecting functional cookies may limit certain website features</li>
                  <li>Some website functionality may become unavailable without certain cookies</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">6. Cookie Duration</h2>
                <p>Cookies have different lifespans depending on their purpose:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li><strong>Session Cookies:</strong> Deleted when you close your browser</li>
                  <li><strong>Persistent Cookies:</strong> Remain for a specified period (typically 30 days to 2 years)</li>
                  <li><strong>Authentication Cookies:</strong> Usually expire after 7-30 days for security</li>
                  <li><strong>Preference Cookies:</strong> Typically last 1 year</li>
                  <li><strong>Analytics Cookies:</strong> Usually 26 months (Google Analytics standard)</li>
                </ul>
                <p className="mt-4">
                  You can delete cookies at any time through your browser settings, though this may affect your website experience.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">7. International Data Transfers</h2>
                <p>
                  Some cookies may transfer data to countries outside your country of residence, particularly the United States where our servers and third-party services are located. We ensure appropriate safeguards are in place to protect your data in accordance with applicable data protection laws.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">8. Children's Privacy</h2>
                <p>
                  Our website and services are not intended for children under 18. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">9. Updates to This Policy</h2>
                <p>
                  We may update this Cookie Policy from time to time to reflect changes in our practices, applicable laws, or third-party services. We will notify you of any material changes by posting the updated policy on this page and updating the "Last Updated" date.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">10. Legal Framework</h2>
                <p>
                  This Cookie Policy is designed to comply with:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li><strong>GDPR (General Data Protection Regulation):</strong> EU Regulation 2016/679</li>
                  <li><strong>ePrivacy Directive:</strong> Directive 2002/58/EC</li>
                  <li><strong>CCPA (California Consumer Privacy Act):</strong> California Civil Code §1798.100</li>
                  <li><strong>Other applicable data protection laws</strong></li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">11. Contact Us</h2>
                <p>If you have questions about this Cookie Policy or our cookie practices, contact us at:</p>
                <div className="bg-slate-900 p-4 rounded-lg mt-4">
                  <p><strong>The Section 8 Landlord Cashflow Academy™</strong></p>
                  <p>Email: <a href="mailto:privacy@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">privacy@mail.section8landlordcourse.online</a></p>
                  <p>Support: <a href="mailto:support@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">support@mail.section8landlordcourse.online</a></p>
                  <p>Address: 2709 North Hayden Island Drive, STE 911606, Portland, Oregon 97217</p>
                </div>
              </section>

              <section className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-6 mt-8">
                <h3 className="text-xl font-bold text-blue-400 mb-3">Your Rights</h3>
                <p className="text-white">
                  Under applicable data protection laws, you have the right to access, correct, delete, or restrict the processing of your personal data. You may also have the right to object to processing or request data portability. To exercise these rights, please contact us using the information above.
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
