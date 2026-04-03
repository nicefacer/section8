'use client'

import Link from 'next/link'
import { FileText, ArrowLeft } from 'lucide-react'
import { PageViewTracker } from '@/components/page-view-tracker'

export default function TermsPage() {
  return (
    <>
      <PageViewTracker pageType="terms" pageName="Terms & Conditions" />
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center text-yellow-400 hover:text-yellow-300 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <div className="bg-slate-800 rounded-lg p-8 md:p-12 border border-slate-700">
            <div className="flex items-center gap-4 mb-8">
              <FileText className="w-12 h-12 text-yellow-400" />
              <div>
                <h1 className="text-4xl font-black text-white">Terms & Conditions</h1>
                <p className="text-slate-400 text-sm mt-1">Last Updated: January 9, 2026</p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none space-y-6 text-slate-300">
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">1. Agreement to Terms</h2>
                <p>
                  By accessing or using The Section 8 Landlord Cashflow Academy™ ("the Platform," "we," "our," or "us"), you agree to be bound by these Terms and Conditions. If you do not agree with these terms, you must not access or use our services.
                </p>
                <p className="mt-4">
                  These terms apply to all users, including visitors, students, registered users, and anyone who accesses the Platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">2. Educational Services</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Course Description</h3>
                <p>
                  The Section 8 Landlord Cashflow Academy™ provides online educational content, training materials, tools, and resources related to Section 8 housing investment strategies. Our services include:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Video training modules and lessons</li>
                  <li>Downloadable templates, calculators, and tools</li>
                  <li>Community discussion forums</li>
                  <li>Deal review and feedback services</li>
                  <li>Certification upon course completion</li>
                  <li>Ongoing updates and additional resources</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Not Financial, Legal, or Tax Advice</h3>
                <p className="font-semibold text-white">
                  IMPORTANT: The content provided through The Section 8 Landlord Cashflow Academy™ is for educational and informational purposes ONLY. It does NOT constitute:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>Financial advice or investment recommendations</li>
                  <li>Legal advice or counsel</li>
                  <li>Tax advice or guidance</li>
                  <li>Guarantees of earnings or results</li>
                  <li>Professional services of any kind</li>
                </ul>
                <p className="mt-4 font-semibold text-yellow-400">
                  You must consult with qualified professionals (financial advisors, attorneys, CPAs, etc.) before making any investment, legal, or financial decisions.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">3. User Accounts and Registration</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Account Creation</h3>
                <p>To access our courses, you must:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Be at least 18 years of age</li>
                  <li>Provide accurate and complete registration information</li>
                  <li>Maintain the security of your account credentials</li>
                  <li>Immediately notify us of any unauthorized use of your account</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Account Responsibilities</h3>
                <p>You are responsible for:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>All activity that occurs under your account</li>
                  <li>Maintaining the confidentiality of your password</li>
                  <li>Ensuring your account information is current and accurate</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Account Termination</h3>
                <p>
                  We reserve the right to suspend or terminate your account if you violate these Terms, engage in fraudulent activity, or for any other reason at our sole discretion.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">4. Payment and Pricing</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Course Pricing</h3>
                <p>
                  Course prices are displayed in USD and are subject to change. The price you pay is the price displayed at the time of purchase. Special promotional pricing may be offered for limited time periods.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Payment Processing</h3>
                <p>
                  Payments are processed securely through third-party payment processors (including Dodo Payment and other authorized payment gateways). By providing payment information, you represent that you are authorized to use the payment method.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Taxes</h3>
                <p>
                  You are responsible for all applicable taxes associated with your purchase. Prices do not include sales tax, VAT, or other taxes unless explicitly stated.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">5. Refund Policy</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">90-Day Money-Back Guarantee</h3>
                <p>
                  We offer a 90-Day Risk-Free Money-Back Guarantee under the following conditions:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>You must have completed at least 80% of the course content</li>
                  <li>You must have used the provided tools and resources</li>
                  <li>You must have made a good-faith effort to implement the strategies taught</li>
                  <li>Request must be made within 90 days of purchase</li>
                  <li>Request must be submitted via email to support@mail.section8landlordcourse.online</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Refund Exclusions</h3>
                <p>Refunds will NOT be granted if:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>You have completed less than 80% of the course</li>
                  <li>You have violated these Terms of Service</li>
                  <li>You have shared your account or course materials with others</li>
                  <li>You are requesting a refund after the 90-day period</li>
                  <li>You have previously received a refund for this course</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Refund Processing</h3>
                <p>
                  Approved refunds will be processed within 7-10 business days to the original payment method. Upon refund, your access to the course and all materials will be immediately terminated.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">6. License and Intellectual Property</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Limited License</h3>
                <p>
                  Upon purchase, you are granted a limited, non-exclusive, non-transferable, revocable license to access and use the course materials for your personal, non-commercial use only.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Prohibited Uses</h3>
                <p>You may NOT:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Copy, reproduce, or distribute course materials</li>
                  <li>Share your account credentials with others</li>
                  <li>Record, screenshot, or download course videos (except designated downloadable resources)</li>
                  <li>Resell, sublicense, or commercialize any course content</li>
                  <li>Modify, adapt, or create derivative works</li>
                  <li>Use course content to create competing products or services</li>
                  <li>Remove copyright notices or proprietary markings</li>
                  <li>Use automated tools, bots, or scripts to access or download content</li>
                  <li>Reverse engineer, decompile, or disassemble any software or technology on the Platform</li>
                  <li>Use the Platform for any illegal, fraudulent, or unauthorized purpose</li>
                  <li>Impersonate any person, business, or entity, including Platform staff</li>
                  <li>Upload or transmit viruses, malware, or any malicious code</li>
                  <li>Attempt to gain unauthorized access to Platform systems or user accounts</li>
                  <li>Use course materials to train, develop, or improve artificial intelligence or machine learning models</li>
                  <li>Publicly disparage or defame the Platform, its content, or its instructors without factual basis</li>
                  <li>Engage in any activity that disrupts or interferes with Platform services</li>
                  <li>Use course strategies to engage in predatory, unethical, or discriminatory housing practices</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Ownership</h3>
                <p>
                  All course content, including videos, text, graphics, logos, tools, and software, are the property of The Section 8 Landlord Cashflow Academy™ and are protected by copyright, trademark, and other intellectual property laws.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">7. User-Generated Content</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Community Guidelines</h3>
                <p>
                  When participating in discussions, deal reviews, or other community features, you agree to:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Be respectful and professional</li>
                  <li>Not post offensive, harassing, or discriminatory content</li>
                  <li>Not share spam, promotional content, or solicitations</li>
                  <li>Not disclose personal or confidential information</li>
                  <li>Respect the privacy and intellectual property of others</li>
                  <li>Not post false, misleading, or defamatory statements about other users, staff, or third parties</li>
                  <li>Not recruit or solicit other users for competing platforms, courses, or business opportunities</li>
                  <li>Not share advice that violates fair housing laws, anti-discrimination regulations, or tenant rights</li>
                  <li>Not engage in personal attacks, bullying, or targeted harassment of any community member</li>
                  <li>Report any violations of community guidelines to Platform moderators promptly</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Content License</h3>
                <p>
                  By posting content in our community forums or submitting deals for review, you grant us a perpetual, worldwide, royalty-free license to use, display, and distribute that content for platform operations and promotional purposes.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">8. Disclaimers and Limitations of Liability</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">No Guarantees</h3>
                <p className="font-semibold text-yellow-400">
                  WE MAKE NO GUARANTEES, REPRESENTATIONS, OR WARRANTIES OF ANY KIND REGARDING:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>Your ability to earn income or achieve specific results</li>
                  <li>The success of any real estate investment strategy</li>
                  <li>Market conditions or government program availability</li>
                  <li>The accuracy, completeness, or timeliness of course content</li>
                  <li>The legality of any investment strategy in your specific jurisdiction—you are solely responsible for compliance with all local, state, and federal laws</li>
                  <li>Protection from lawsuits, legal claims, or disputes arising from your real estate activities—you assume all legal risks associated with property investment</li>
                  <li>The behavior, reliability, or performance of tenants, contractors, property managers, or any third parties you engage</li>
                  <li>The outcome of any PHA inspections, housing authority decisions, or government program applications</li>
                  <li>That strategies taught will prevent foreclosure, bankruptcy, litigation, or any adverse financial or legal outcome</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Investment Risks</h3>
                <p>
                  Real estate investing involves substantial risk, including:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Loss of principal investment</li>
                  <li>Property damage or depreciation</li>
                  <li>Market fluctuations and economic downturns</li>
                  <li>Changes in government programs and regulations</li>
                  <li>Tenant defaults or vacancies</li>
                  <li>Unexpected expenses and liabilities</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Platform "As Is"</h3>
                <p>
                  The Platform is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, either express or implied. We do not guarantee uninterrupted, error-free, or secure access to our services.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Limitation of Liability</h3>
                <p className="font-semibold text-white">
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE SECTION 8 LANDLORD CASHFLOW ACADEMY™ SHALL NOT BE LIABLE FOR:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>Any indirect, incidental, special, or consequential damages</li>
                  <li>Loss of profits, revenue, or business opportunities</li>
                  <li>Investment losses or financial damages</li>
                  <li>Damages resulting from your use of course content or strategies</li>
                  <li>Damages exceeding the amount you paid for the course</li>
                  <li>Legal fees, court costs, or expenses arising from any lawsuit, claim, or legal action you face related to your real estate activities</li>
                  <li>Damages arising from tenant disputes, evictions, property damage, or personal injury claims on your properties</li>
                  <li>Losses due to fraud, misrepresentation, or illegal activities by third parties you engage based on course recommendations</li>
                  <li>Regulatory fines, penalties, or sanctions imposed by housing authorities, government agencies, or courts</li>
                  <li>Any claims arising from your failure to obtain proper insurance, permits, licenses, or professional advice</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">9. Indemnification</h2>
                <p>
                  You agree to indemnify, defend, and hold harmless The Section 8 Landlord Cashflow Academy™, its officers, directors, employees, and agents from any claims, liabilities, damages, losses, and expenses (including legal fees) arising from:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Your use of the Platform or course materials</li>
                  <li>Your violation of these Terms</li>
                  <li>Your violation of any third-party rights</li>
                  <li>Any investment decisions you make</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">10. Termination</h2>
                <p>
                  We reserve the right to terminate or suspend your access to the Platform immediately, without prior notice, for any reason, including:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Violation of these Terms</li>
                  <li>Fraudulent or illegal activity</li>
                  <li>Sharing account credentials</li>
                  <li>Abusive behavior toward staff or other users</li>
                </ul>
                <p className="mt-4">
                  Upon termination, your right to access the course materials will immediately cease. Termination does not entitle you to a refund unless you qualify under our Refund Policy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">11. Governing Law and Dispute Resolution</h2>
                
                <h3 className="text-xl font-semibold text-white mb-3">Governing Law</h3>
                <p>
                  These Terms shall be governed by and construed in accordance with the laws of Wyoming, United States, without regard to its conflict of law provisions.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Mandatory Direct Resolution (No Litigation Agreement)</h3>
                <p className="font-semibold text-yellow-400 mb-4">
                  BY USING THIS PLATFORM, YOU EXPRESSLY AGREE TO THE FOLLOWING DISPUTE RESOLUTION PROCESS AND WAIVE YOUR RIGHT TO PURSUE LITIGATION:
                </p>
                <p className="mb-4">
                  Both parties agree that any dispute, claim, or controversy arising out of or relating to these Terms, your use of the Platform, course content, or any services provided shall be resolved exclusively through direct, good-faith negotiation between you and The Section 8 Landlord Cashflow Academy™.
                </p>
                <p className="font-semibold text-white mb-2">You expressly agree that:</p>
                <ul className="list-disc pl-6 space-y-2 mb-4">
                  <li><strong>No Lawsuits:</strong> You will not initiate, file, or participate in any lawsuit, legal action, or court proceeding against The Section 8 Landlord Cashflow Academy™, its owners, officers, directors, employees, agents, or affiliates for any reason whatsoever</li>
                  <li><strong>Direct Communication Only:</strong> All disputes must be communicated directly to us via email at legal@mail.section8landlordcourse.online before any other action is taken</li>
                  <li><strong>No Third-Party Involvement:</strong> You agree not to involve any third party, including but not limited to attorneys, collection agencies, regulatory bodies, or consumer protection agencies, without first attempting direct resolution with us for a minimum of 60 days</li>
                  <li><strong>Refund as Resolution:</strong> We commit to resolving disputes quickly and fairly, including issuing full or partial refunds where warranted, provided you agree to settle the matter privately and directly without legal action</li>
                  <li><strong>Confidential Settlement:</strong> Any resolution, refund, or settlement reached shall be confidential and you agree not to publicly disclose the terms or details of any settlement</li>
                  <li><strong>Waiver of Court Rights:</strong> You voluntarily and knowingly waive your right to sue, bring legal claims, or seek judicial remedies against the Platform in any court of law</li>
                  <li><strong>60-Day Resolution Period:</strong> Both parties agree to a mandatory 60-day direct negotiation period before any other dispute resolution method may be considered</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Binding Arbitration (If Direct Resolution Fails)</h3>
                <p>
                  If direct negotiation does not resolve the dispute within 60 days, both parties agree to submit the dispute to binding arbitration administered by the American Arbitration Association (AAA) under its Consumer Arbitration Rules. The arbitration shall be conducted in Wyoming, United States, and the arbitrator's decision shall be final and binding. Each party shall bear their own costs, and the arbitrator may not award punitive damages.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Class Action Waiver</h3>
                <p>
                  You agree to resolve disputes on an individual basis only. You expressly waive any right to participate in class actions, class-wide arbitration, representative actions, or any consolidated proceedings against the Platform.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Liquidated Damages for Breach</h3>
                <p>
                  If you breach this dispute resolution agreement by initiating legal proceedings without following the mandatory direct resolution process, you agree to pay The Section 8 Landlord Cashflow Academy™ liquidated damages of $10,000 USD, plus all attorney fees, court costs, and expenses incurred in defending against such action. This amount represents a reasonable estimate of damages and is not intended as a penalty.
                </p>

                <h3 className="text-xl font-semibold text-white mb-3 mt-6">Our Commitment to Fair Resolution</h3>
                <p>
                  We are committed to treating all users fairly. If you have a legitimate complaint or concern, we promise to:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Respond to your concern within 48 hours of receipt</li>
                  <li>Investigate the matter thoroughly and in good faith</li>
                  <li>Offer a fair resolution, including refunds where appropriate</li>
                  <li>Work with you to reach a mutually satisfactory outcome</li>
                </ul>
                <p className="mt-4 text-yellow-400">
                  Contact us at: legal@mail.section8landlordcourse.online or support@mail.section8landlordcourse.online
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">12. Changes to Terms</h2>
                <p>
                  We reserve the right to modify these Terms at any time. Material changes will be communicated via email or platform notification. Your continued use of the Platform after changes are posted constitutes acceptance of the modified Terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">13. Severability</h2>
                <p>
                  If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions shall remain in full force and effect.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">14. Entire Agreement</h2>
                <p>
                  These Terms, together with our Privacy Policy and Refund Policy, constitute the entire agreement between you and The Section 8 Landlord Cashflow Academy™ regarding use of the Platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">15. Contact Information</h2>
                <p>For questions about these Terms, contact us at:</p>
                <div className="bg-slate-900 p-4 rounded-lg mt-4">
                  <p><strong>The Section 8 Landlord Cashflow Academy™</strong></p>
                  <p>Email: <a href="mailto:legal@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">legal@mail.section8landlordcourse.online</a></p>
                  <p>Support: <a href="mailto:support@mail.section8landlordcourse.online" className="text-yellow-400 hover:underline">support@mail.section8landlordcourse.online</a></p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white mb-4">16. AI-Assisted Content Disclosure</h2>
                <p className="font-semibold text-white mb-4">
                  The creator acknowledges the use of specialized trained AI agents in the production of this course content, particularly for research purposes.
                </p>
                <p className="mb-4">
                  While we strive for accuracy and quality in all course materials, AI systems can make mistakes. The creator regrets any unnoticed mistaken content in this product.
                </p>
                <p className="font-semibold text-yellow-400">
                  IMPORTANT LIABILITY NOTICE: The creator is not liable for any consequences resulting from the use of this content. Users are responsible for verifying information and consulting with qualified professionals before making any investment, legal, or financial decisions based on course materials.
                </p>
                <p className="mt-4">
                  By using this course, you acknowledge and accept that:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>Some course content was created with the assistance of AI technology</li>
                  <li>AI-generated content may contain errors or inaccuracies</li>
                  <li>You are responsible for independently verifying all information</li>
                  <li>The creator is not liable for any reliance on AI-assisted content</li>
                </ul>
              </section>

              <section className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-6 mt-8">
                <h3 className="text-xl font-bold text-yellow-400 mb-3">Acknowledgment</h3>
                <p className="text-white">
                  BY USING THE SECTION 8 LANDLORD CASHFLOW ACADEMY™, YOU ACKNOWLEDGE THAT YOU HAVE READ, UNDERSTOOD, AND AGREE TO BE BOUND BY THESE TERMS AND CONDITIONS.
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
