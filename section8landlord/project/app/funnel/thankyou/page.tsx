'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  CheckCircle, 
  Award, 
  Users, 
  Gift,
  Mail,
  Copy,
  ExternalLink,
  BookOpen,
  Video,
  Calendar,
  DollarSign,
  FileText,
  Download,
  ArrowRight
} from 'lucide-react'
import { toast } from 'sonner'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'

function ThankYouContent() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [referralsSent, setReferralsSent] = useState(0)
  const { reportPurchaseConversion, reportConversion } = useGoogleAdsConversion()
  
  // Check if this is a lead confirmation or purchase thank you
  // Whop redirects include status=success AND payment_id — that's a real purchase, NOT a lead confirmation
  const confirmationStatus = searchParams.get('status')
  const confirmationMessage = searchParams.get('message')
  const hasPaymentId = searchParams.get('payment_id') || searchParams.get('receipt_id')
  const isLeadConfirmation = !hasPaymentId && (confirmationStatus === 'success' || confirmationStatus === 'already_confirmed' || confirmationStatus === 'error')
  
  // Track purchase conversion on page load with gclid attribution
  useEffect(() => {
    // Only track if this is a purchase thank you page (not a lead confirmation)
    if (isLeadConfirmation) return

    // Step 1: Try to get gclid from sessionStorage (most reliable - same browser tab)
    let gclid: string | null = null
    let visitorId: string | null = null
    try {
      const stored = sessionStorage.getItem('s8_attribution')
      if (stored) {
        const attribution = JSON.parse(stored)
        gclid = attribution.gclid
        visitorId = attribution.visitorId
        sessionStorage.removeItem('s8_attribution') // Clean up after use
        console.log('✅ Attribution found in sessionStorage:', { gclid, visitorId })
      }
    } catch (e) {
      console.warn('Failed to read sessionStorage attribution:', e)
    }

    // Step 2: Fallback - try to decode gclid from URL utm_content (Whop preserves UTMs)
    if (!gclid) {
      const utmContent = searchParams.get('utm_content')
      if (utmContent && utmContent.startsWith('gclid_')) {
        gclid = utmContent.replace('gclid_', '')
        console.log('✅ gclid decoded from utm_content:', gclid)
      }
    }

    // Step 3: Fallback - try to decode visitorId from URL utm_term
    if (!visitorId) {
      const utmTerm = searchParams.get('utm_term')
      if (utmTerm && utmTerm.startsWith('vid_')) {
        visitorId = utmTerm.replace('vid_', '')
        console.log('✅ visitorId decoded from utm_term:', visitorId)
      }
    }

    // Step 4: Fallback - try localStorage (in case sessionStorage was lost)
    if (!gclid) {
      try {
        const tracking = localStorage.getItem('s8_tracking')
        if (tracking) {
          const parsed = JSON.parse(tracking)
          gclid = parsed.gclid
          console.log('✅ gclid found in localStorage:', gclid)
        }
      } catch (e) {
        console.warn('Failed to read localStorage tracking:', e)
      }
    }

    // Fire the purchase conversion
    console.log('📊 Firing purchase conversion:', { gclid: gclid || 'not available', visitorId })
    reportPurchaseConversion(997, '')

    // Also notify server about the conversion for analytics
    if (visitorId || gclid) {
      fetch('/api/store-click-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId: visitorId || 'unknown',
          gclid: gclid || null,
          converted: true,
          timestamp: Date.now(),
        }),
      }).catch(console.error)
    }
  }, [isLeadConfirmation, reportPurchaseConversion, reportConversion, searchParams])
  
  // Unique referral link for this user
  const referralLink = "https://yourdomain.com/funnel/landing?ref=USER_ID"

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink)
    toast.success('Referral link copied to clipboard!')
  }

  const sendReferral = async () => {
    if (!email) {
      toast.error('Please enter an email address')
      return
    }

    // In production, you'd send this to your API
    console.log('Sending referral to:', email)
    
    toast.success(`Invitation sent to ${email}!`)
    setReferralsSent(prev => prev + 1)
    setEmail('')
  }

  // If this is a lead confirmation, show the lead thank you page
  if (isLeadConfirmation) {
    return <LeadConfirmationThankYou status={confirmationStatus} message={confirmationMessage} />
  }

  // Otherwise show the purchase thank you page
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 via-slate-900 to-slate-900">
      {/* Success Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-block bg-white text-green-600 rounded-full p-4 mb-4">
            <CheckCircle className="w-16 h-16" />
          </div>
          <h1 className="text-5xl font-black text-white mb-4">
            🎉 WELCOME TO THE ACADEMY! 🎉
          </h1>
          <p className="text-2xl text-green-100">
            Your Section 8 Cashflow Journey Starts NOW
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Next Steps */}
        <div className="max-w-5xl mx-auto mb-12">
          <Card className="bg-slate-800 border-slate-600 mb-8">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
                <Award className="w-8 h-8 text-yellow-400" />
                Your Next Steps to Success
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[
                  {
                    step: "1",
                    title: "Check Your Email (Within 5 Minutes)",
                    icon: <Mail className="w-8 h-8 text-blue-400" />,
                    description: "Your login credentials and welcome guide are on their way. Check your spam folder if you don't see it.",
                    action: null
                  },
                  {
                    step: "2",
                    title: "Access Your Course Dashboard",
                    icon: <BookOpen className="w-8 h-8 text-purple-400" />,
                    description: "Log in and start with Module 1: Section 8 Fundamentals. Complete orientation within 48 hours.",
                    action: (
                      <Button 
                        onClick={() => window.location.href = '/dashboard'}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Go to Dashboard <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    )
                  },
                  {
                    step: "3",
                    title: "Join the Private Community",
                    icon: <Users className="w-8 h-8 text-green-400" />,
                    description: "Connect with 2,800+ investors, ask questions, and find deal partners. Introductions start here.",
                    action: (
                      <Button 
                        onClick={() => window.location.href = '/groups'}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Join Community <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    )
                  },
                  {
                    step: "4",
                    title: "Download Your Bonus Tools",
                    icon: <Gift className="w-8 h-8 text-yellow-400" />,
                    description: "Get the Deal Calculator, Compliance Checklist, Tenant Screening Framework, and all bonuses ($4,182 value).",
                    action: (
                      <Button 
                        onClick={() => window.location.href = '/resources'}
                        className="bg-yellow-600 hover:bg-yellow-700"
                      >
                        Get Bonuses <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    )
                  },
                  {
                    step: "5",
                    title: "Attend Live Onboarding Call (This Week)",
                    icon: <Video className="w-8 h-8 text-red-400" />,
                    description: "Every Wednesday at 7 PM EST. Get your questions answered live and meet fellow students.",
                    action: (
                      <Button 
                        onClick={() => window.open('https://calendly.com/your-link', '_blank')}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Reserve Seat <Calendar className="w-4 h-4 ml-2" />
                      </Button>
                    )
                  },
                ].map((step, index) => (
                  <div key={index} className="bg-slate-700 rounded-lg p-6 flex gap-6 items-start">
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-2xl font-black text-slate-900">
                        {step.step}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-3">
                        {step.icon}
                        <h3 className="text-2xl font-bold text-white">{step.title}</h3>
                      </div>
                      <p className="text-slate-300 mb-4">{step.description}</p>
                      {step.action}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Wins */}
          <Card className="bg-gradient-to-br from-blue-600 to-purple-600 border-none mb-8">
            <CardContent className="p-8 text-white">
              <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                <CheckCircle className="w-8 h-8" />
                Your First 7 Days Action Plan
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white/10 rounded-lg p-4">
                  <div className="font-bold text-xl mb-2">Days 1-2</div>
                  <div className="text-sm">Complete Module 1 & download all bonuses</div>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <div className="font-bold text-xl mb-2">Days 3-5</div>
                  <div className="text-sm">Research 3 markets using the framework, run 10 deal analyses</div>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <div className="font-bold text-xl mb-2">Days 6-7</div>
                  <div className="text-sm">Attend live call, connect with community, set 90-day goal</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral System */}
        <div className="max-w-5xl mx-auto mb-12">
          <Card className="bg-gradient-to-br from-yellow-500 to-orange-500 border-none">
            <CardHeader>
              <CardTitle className="text-4xl font-black text-slate-900 flex items-center gap-3">
                <Gift className="w-10 h-10" />
                Earn Rewards: Refer Friends & Get Paid!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-white rounded-lg p-8 mb-6">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">
                  How the Referral Program Works:
                </h3>
                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div className="text-center">
                    <div className="bg-green-100 text-green-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 text-3xl font-black">
                      1
                    </div>
                    <h4 className="font-bold mb-2">Share Your Link</h4>
                    <p className="text-sm text-slate-600">Send your unique referral link to friends, family, or social media</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-blue-100 text-blue-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 text-3xl font-black">
                      2
                    </div>
                    <h4 className="font-bold mb-2">They Enroll</h4>
                    <p className="text-sm text-slate-600">When someone joins using your link, they get the full training</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-purple-100 text-purple-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 text-3xl font-black">
                      3
                    </div>
                    <h4 className="font-bold mb-2">You Earn Commissions</h4>
                    <p className="text-sm text-slate-600">Earn 20% (Level 1), 10% (Level 2), or 5% (Level 3) based on your referral network</p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-6">
                  <div className="text-center mb-4">
                    <DollarSign className="w-12 h-12 text-green-600 mx-auto mb-2" />
                    <h4 className="text-2xl font-bold text-slate-900 mb-2">
                      Commission Structure
                    </h4>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg p-4 text-center">
                      <div className="text-sm font-semibold text-slate-600 mb-2">Level 1 (Direct)</div>
                      <div className="text-4xl font-black text-green-600 mb-1">20%</div>
                      <div className="text-sm text-slate-600">$200 - $356 per sale</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-center">
                      <div className="text-sm font-semibold text-slate-600 mb-2">Level 2 (Indirect)</div>
                      <div className="text-4xl font-black text-blue-600 mb-1">10%</div>
                      <div className="text-sm text-slate-600">$100 - $178 per sale</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-center">
                      <div className="text-sm font-semibold text-slate-600 mb-2">Level 3 (3rd Tier)</div>
                      <div className="text-4xl font-black text-purple-600 mb-1">5%</div>
                      <div className="text-sm text-slate-600">$50 - $89 per sale</div>
                    </div>
                  </div>
                  <div className="mt-4 text-center text-sm text-slate-600">
                    Based on current pricing: $997 (special) or $1,779 (standard)
                  </div>
                </div>
              </div>

              {/* Referral Actions */}
              <div className="bg-slate-900 rounded-lg p-8">
                <h3 className="text-2xl font-bold text-white mb-6">
                  Start Referring Today:
                </h3>

                {/* Copy Link */}
                <div className="mb-6">
                  <label className="text-white font-semibold mb-2 block">Your Unique Referral Link:</label>
                  <div className="flex gap-2">
                    <Input 
                      value={referralLink} 
                      readOnly 
                      className="bg-slate-800 text-white border-slate-600"
                    />
                    <Button onClick={copyReferralLink} className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 flex-shrink-0">
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                  </div>
                </div>

                {/* Email Invite */}
                <div className="mb-6">
                  <label className="text-white font-semibold mb-2 block">Invite a Friend by Email:</label>
                  <div className="flex gap-2">
                    <Input 
                      type="email"
                      placeholder="friend@email.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-slate-800 text-white border-slate-600"
                    />
                    <Button onClick={sendReferral} className="bg-green-500 hover:bg-green-600 flex-shrink-0">
                      <Mail className="w-4 h-4 mr-2" />
                      Send Invite
                    </Button>
                  </div>
                </div>

                {/* Stats */}
                {referralsSent > 0 && (
                  <div className="bg-green-600 rounded-lg p-4 text-white text-center">
                    <div className="text-3xl font-black mb-1">{referralsSent}</div>
                    <div className="text-sm">Referral{referralsSent > 1 ? 's' : ''} Sent Today!</div>
                  </div>
                )}

                {/* Social Share Buttons */}
                <div className="mt-6">
                  <div className="text-white font-semibold mb-3">Share on Social Media:</div>
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`, '_blank')}
                      className="bg-blue-600 hover:bg-blue-700 flex-1"
                    >
                      Facebook
                    </Button>
                    <Button 
                      onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(referralLink)}&text=Just enrolled in the Section 8 Landlord Cashflow Academy! Building recession-proof passive income. Check it out:`, '_blank')}
                      className="bg-sky-500 hover:bg-sky-600 flex-1"
                    >
                      Twitter
                    </Button>
                    <Button 
                      onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`, '_blank')}
                      className="bg-blue-700 hover:bg-blue-800 flex-1"
                    >
                      LinkedIn
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Support Section */}
        <div className="max-w-5xl mx-auto">
          <Card className="bg-slate-800 border-slate-600">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold text-white mb-4">
                Need Help Getting Started?
              </h3>
              <p className="text-slate-300 mb-6">
                Our support team is here for you. Email us anytime at support@section8cashflow.com
                <br />or use the chat widget in your course dashboard.
              </p>
              <div className="flex gap-4 justify-center">
                <Button 
                  onClick={() => window.location.href = '/support'}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Contact Support
                </Button>
                <Button 
                  onClick={() => window.location.href = '/dashboard'}
                  variant="outline"
                  className="border-slate-600 text-white hover:bg-slate-700"
                >
                  Go to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700 py-8 mt-12">
        <div className="container mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
          <p className="mt-2">You're now part of an elite community of recession-proof investors.</p>
        </div>
      </div>
    </div>
  )
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900" />}>
      <ThankYouContent />
    </Suspense>
  )
}

// Lead Confirmation Thank You Component
function LeadConfirmationThankYou({ status, message }: { status: string | null; message: string | null }) {
  const isSuccess = status === 'success' || status === 'already_confirmed'
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        <Card className="bg-slate-800/80 border-slate-700 backdrop-blur-sm shadow-2xl">
          <CardContent className="p-8 md:p-12 text-center">
            {isSuccess ? (
              <>
                {/* Success Icon */}
                <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                  <CheckCircle className="w-12 h-12 text-green-500" />
                </div>
                
                {/* Title */}
                <h1 className="text-3xl md:text-4xl font-black text-white mb-4">
                  🎉 You're All Set!
                </h1>
                
                <p className="text-xl text-slate-300 mb-8">
                  {message || 'Your email has been confirmed!'}
                </p>
                
                {/* Download Box */}
                <div className="bg-gradient-to-r from-yellow-500/20 to-yellow-400/10 border border-yellow-500/30 rounded-xl p-6 mb-8">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <FileText className="w-8 h-8 text-yellow-500" />
                    <h3 className="text-xl font-bold text-white">Your Free Checklist</h3>
                  </div>
                  <p className="text-slate-300 mb-4">
                    Check your email — we've sent you the download link for your <strong className="text-yellow-400">HQS Inspection Readiness Checklist</strong>.
                  </p>
                  <div className="text-sm text-slate-400">
                    📧 Can't find it? Check your spam/promotions folder.
                  </div>
                </div>
                
                {/* What's Next */}
                <div className="text-left bg-slate-900/50 rounded-xl p-6 mb-8">
                  <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-blue-400" />
                    What's Coming to Your Inbox:
                  </h4>
                  <ul className="space-y-3 text-slate-300">
                    <li className="flex items-start gap-3">
                      <span className="bg-blue-500/20 text-blue-400 text-xs font-bold px-2 py-1 rounded">TODAY</span>
                      <span>Your download link + getting started tips</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="bg-purple-500/20 text-purple-400 text-xs font-bold px-2 py-1 rounded">DAY 1</span>
                      <span>The #1 reason investors fail inspections (avoid this)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded">DAY 2</span>
                      <span>Real case study: $40K to $6,200/month cash flow</span>
                    </li>
                  </ul>
                </div>
                
                {/* CTA */}
                <div className="space-y-4">
                  <p className="text-slate-400 text-sm">Ready to take Section 8 seriously?</p>
                  <Button 
                    onClick={() => window.location.href = '/funnel/sales'}
                    className="bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-400 hover:to-yellow-300 text-slate-900 font-bold text-lg px-8 py-6 rounded-xl shadow-lg shadow-yellow-500/30"
                  >
                    See Our Full Program
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Error State */}
                <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-5xl">😕</span>
                </div>
                
                <h1 className="text-3xl font-bold text-white mb-4">
                  Something Went Wrong
                </h1>
                
                <p className="text-xl text-slate-300 mb-8">
                  {message || 'The confirmation link may have expired or is invalid.'}
                </p>
                
                <div className="space-y-4">
                  <Button 
                    onClick={() => window.location.href = '/funnel/landing'}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl"
                  >
                    Try Again
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
        
        {/* Footer */}
        <p className="text-center text-slate-500 text-sm mt-8">
          © {new Date().getFullYear()} Section 8 Landlord Mastery. All rights reserved.
        </p>
      </div>
    </div>
  )
}
