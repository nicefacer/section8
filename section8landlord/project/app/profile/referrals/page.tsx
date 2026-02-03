'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  Clock,
  Copy,
  Mail,
  Share2,
  Gift,
  ArrowUpRight,
  AlertCircle,
  ArrowLeft,
  LayoutDashboard,
  UserCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface ReferralData {
  settings: any
  referrals: {
    level1: any[]
    level2: any[]
    level3: any[]
  }
  earnings: any[]
  stats: any
}

const EMAIL_TEMPLATES = [
  {
    id: 1,
    subject: "🏠 Build Recession-Proof Income with Section 8",
    body: `Hey [Name],

I wanted to share something exciting with you!

I just enrolled in the Section 8 Landlord Cashflow Academy and I'm already impressed with the quality. Since you've mentioned wanting to get into real estate investing, I thought this would be perfect for you.

Here's why I think you'd love it:
✅ Government-subsidized rent payments (no more chasing tenants!)
✅ Step-by-step system from deal analysis to lease signing
✅ Recession-proof strategy that actually works
✅ Complete toolkit worth over $4,000 included

The best part? They have a limited-time offer right now.

Check it out here: [YOUR_REFERRAL_LINK]

If you have any questions about the program, let me know!

[Your Name]`
  },
  {
    id: 2,
    subject: "Finally! A Real Estate Strategy That Makes Sense",
    body: `Hi [Name],

Remember when we talked about passive income and real estate?

I found something that actually delivers on those promises - the Section 8 Landlord Cashflow Academy.

What sold me:
• Government backs the rent payments (vacancy risk = gone)
• Real investors teaching their actual systems (not theory)
• Deal calculator shows you the numbers BEFORE you buy
• Professional certification you can actually use

I'm going through the modules now and wanted to give you first dibs before the price goes up.

Here's my personal link: [YOUR_REFERRAL_LINK]

Worth checking out if you're serious about building wealth through real estate.

Talk soon,
[Your Name]`
  },
  {
    id: 3,
    subject: "Quick Question About Your Real Estate Goals",
    body: `[Name],

Quick question - are you still interested in real estate investing?

I ask because I just started a Section 8 training program that's exactly what I've been looking for. If you're still looking too, this might be it.

The program teaches:
→ How to find cash-flowing Section 8 properties
→ Government compliance (avoid costly mistakes)
→ Tenant screening that actually works
→ Market selection strategies

They include all the tools and templates you need - deal calculator, compliance checklists, screening systems, everything.

If you're curious: [YOUR_REFERRAL_LINK]

No pressure - just thought of you since we've talked about this before.

Best,
[Your Name]`
  },
  {
    id: 4,
    subject: "Follow-Up: Section 8 Real Estate Opportunity",
    body: `Hi [Name],

I sent you info about the Section 8 Landlord Academy last week and wanted to follow up.

I've now completed 3 modules and I have to say - this is the real deal. The quality is incredible.

A few quick highlights:
• Already analyzed 5 potential deals using their calculator
• Found 2 markets I'm seriously considering
• Connected with other investors in the community
• Downloaded all the bonus tools (worth $4,182 alone)

The enrollment window is closing soon and the price is going up.

If you were on the fence, now's the time: [YOUR_REFERRAL_LINK]

Happy to answer any questions if you want to chat!

[Your Name]`
  },
  {
    id: 5,
    subject: "Last Chance: Section 8 Academy Enrollment Closing",
    body: `[Name],

Just a heads up - the Section 8 Landlord Academy enrollment period is ending this week.

I know you were interested, so I didn't want you to miss out.

Quick recap of what you get:
✓ 12 comprehensive training modules
✓ Professional Section 8 certification
✓ Complete toolkit ($4,182 value)
✓ Private community access
✓ Live coaching calls
✓ First deal or refund guarantee

Current pricing won't be available after this cohort closes.

Here's the link if you want to secure your spot: [YOUR_REFERRAL_LINK]

If it's not right for you, no worries at all - just wanted to make sure you had the option!

Cheers,
[Your Name]`
  },
]

export default function StudentReferralPage() {
  const [data, setData] = useState<ReferralData | null>(null)
  const [loading, setLoading] = useState(true)
  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    fetchReferralData()
  }, [])

  const fetchReferralData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/referrals')
      if (!response.ok) throw new Error('Failed to fetch referral data')

      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Error fetching referral data:', error)
      toast.error('Failed to load referral data')
    } finally {
      setLoading(false)
    }
  }

  const copyReferralLink = () => {
    const link = `${window.location.origin}/funnel/landing?ref=${data?.settings.referralCode}`
    navigator.clipboard.writeText(link)
    toast.success('Referral link copied to clipboard!')
  }

  const copyReferralCode = () => {
    navigator.clipboard.writeText(data?.settings.referralCode || '')
    toast.success('Referral code copied!')
  }

  const copyEmailTemplate = (template: typeof EMAIL_TEMPLATES[0]) => {
    const link = `${window.location.origin}/funnel/landing?ref=${data?.settings.referralCode}`
    const emailBody = template.body.replace('[YOUR_REFERRAL_LINK]', link)
    const fullEmail = `Subject: ${template.subject}\n\n${emailBody}`
    
    navigator.clipboard.writeText(fullEmail)
    toast.success('Email template copied! Paste into your email client.')
  }

  const addReferral = async () => {
    if (!newEmail) {
      toast.error('Please enter an email address')
      return
    }

    try {
      setSending(true)
      const response = await fetch('/api/referrals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referredEmail: newEmail,
          referredName: newName,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add referral')
      }

      toast.success('Referral added! Now send them an email.')
      setNewEmail('')
      setNewName('')
      fetchReferralData()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-2xl font-bold mb-2">Loading...</div>
          <div className="text-muted-foreground">Fetching your referral data</div>
        </div>
      </div>
    )
  }

  if (!data) {
    return <div>Error loading referral data</div>
  }

  const referralLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/funnel/landing?ref=${data.settings.referralCode}`

  const allReferrals = [
    ...data.referrals.level1,
    ...data.referrals.level2,
    ...data.referrals.level3,
  ]

  const paidReferrals = allReferrals.filter((r) => r.status === 'PAID')
  const pendingReferrals = allReferrals.filter((r) => r.status === 'PENDING')

  return (
    <div className="container mx-auto p-8 max-w-7xl">
      {/* Navigation Links */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard">
          <Button variant="outline" size="sm">
            <LayoutDashboard className="h-4 w-4 mr-2" />
            Main Dashboard
          </Button>
        </Link>
        <Link href="/profile">
          <Button variant="outline" size="sm">
            <UserCircle className="h-4 w-4 mr-2" />
            My Profile
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">My Referral Dashboard</h1>
        <p className="text-muted-foreground">
          Earn 20% on Level 1, 10% on Level 2, and 5% on Level 3 referrals
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              ${data.stats.totalEarnings.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              ${data.stats.pendingEarnings.toFixed(2)} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.stats.totalReferrals}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {data.stats.paidReferrals} paid
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Paid Out</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ${data.stats.paidEarnings.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Received
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {data.stats.pendingReferrals}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Not yet paid
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Referral Link Section */}
      <Card className="mb-8 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-6 w-6" />
            Your Referral Code & Link
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Your Unique Referral Code
              </label>
              <div className="flex gap-2">
                <Input
                  value={data.settings.referralCode}
                  readOnly
                  className="font-mono text-lg bg-white dark:bg-slate-900"
                />
                <Button onClick={copyReferralCode} variant="outline">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Code
                </Button>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Your Unique Referral Link
              </label>
              <div className="flex gap-2">
                <Input
                  value={referralLink}
                  readOnly
                  className="bg-white dark:bg-slate-900"
                />
                <Button onClick={copyReferralLink}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Link
                </Button>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`, '_blank')}
                variant="outline"
                className="flex-1"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share on Facebook
              </Button>
              <Button
                onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(referralLink)}&text=Just enrolled in the Section 8 Landlord Academy! Check it out:`, '_blank')}
                variant="outline"
                className="flex-1"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share on Twitter
              </Button>
              <Button
                onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`, '_blank')}
                variant="outline"
                className="flex-1"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share on LinkedIn
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Commission Structure */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Commission Structure</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 p-6 rounded-lg border-2 border-green-200 dark:border-green-800">
              <div className="text-5xl font-black text-green-600 mb-2">20%</div>
              <div className="text-lg font-bold mb-2">Level 1</div>
              <div className="text-sm text-muted-foreground">
                People you directly refer
              </div>
              <div className="mt-3 text-sm">
                <strong>Earn: $200-$356</strong> per enrollment
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 p-6 rounded-lg border-2 border-blue-200 dark:border-blue-800">
              <div className="text-5xl font-black text-blue-600 mb-2">10%</div>
              <div className="text-lg font-bold mb-2">Level 2</div>
              <div className="text-sm text-muted-foreground">
                People your referrals refer
              </div>
              <div className="mt-3 text-sm">
                <strong>Earn: $100-$178</strong> per enrollment
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 p-6 rounded-lg border-2 border-purple-200 dark:border-purple-800">
              <div className="text-5xl font-black text-purple-600 mb-2">5%</div>
              <div className="text-lg font-bold mb-2">Level 3</div>
              <div className="text-sm text-muted-foreground">
                People your Level 2 referrals refer
              </div>
              <div className="mt-3 text-sm">
                <strong>Earn: $50-$89</strong> per enrollment
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm">
                <strong>Based on current pricing:</strong> $997 special or $1,779 standard enrollment fee.
                Your commission is calculated when your referral completes payment.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Referrals and Email Templates */}
      <Tabs defaultValue="referrals" className="mb-8">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="referrals">My Referrals</TabsTrigger>
          <TabsTrigger value="emails">Email Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="referrals" className="space-y-6">
          {/* Add New Referral */}
          <Card>
            <CardHeader>
              <CardTitle>Add New Referral</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input
                  placeholder="Friend's email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="flex-1"
                />
                <Input
                  placeholder="Name (optional)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={addReferral} disabled={sending}>
                  <Mail className="h-4 w-4 mr-2" />
                  {sending ? 'Adding...' : 'Add Referral'}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Add their email to track them, then use the email templates below to invite them
              </p>
            </CardContent>
          </Card>

          {/* Level 1 Referrals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Level 1 Referrals ({data.referrals.level1.length})</span>
                <Badge variant="default">20% Commission</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.referrals.level1.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No Level 1 referrals yet. Start sharing your link!
                </p>
              ) : (
                <div className="space-y-3">
                  {data.referrals.level1.map((ref: any) => (
                    <div key={ref.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">
                          {ref.referredName || ref.referredEmail}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {ref.referredEmail}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Added {new Date(ref.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div>
                          <Badge
                            variant={ref.status === 'PAID' ? 'default' : ref.status === 'PENDING' ? 'secondary' : 'destructive'}
                          >
                            {ref.status === 'PAID' && <CheckCircle className="h-3 w-3 mr-1" />}
                            {ref.status === 'PENDING' && <Clock className="h-3 w-3 mr-1" />}
                            {ref.status}
                          </Badge>
                        </div>
                        {ref.earnings.length > 0 && (
                          <div className="text-right">
                            <div className="font-bold text-green-600">
                              ${ref.earnings[0].amount.toFixed(2)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {ref.earnings[0].status}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Level 2 Referrals */}
          {data.referrals.level2.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Level 2 Referrals ({data.referrals.level2.length})</span>
                  <Badge variant="secondary">10% Commission</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.referrals.level2.map((ref: any) => (
                    <div key={ref.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">
                          {ref.referredName || ref.referredEmail}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Referred by: {ref.parentReferral?.referredName || ref.parentReferral?.referredEmail}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={ref.status === 'PAID' ? 'default' : 'secondary'}>
                          {ref.status}
                        </Badge>
                        {ref.earnings.length > 0 && (
                          <div className="font-bold text-green-600">
                            ${ref.earnings[0].amount.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Level 3 Referrals */}
          {data.referrals.level3.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Level 3 Referrals ({data.referrals.level3.length})</span>
                  <Badge variant="outline">5% Commission</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.referrals.level3.map((ref: any) => (
                    <div key={ref.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">
                          {ref.referredName || ref.referredEmail}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Referred by: {ref.parentReferral?.referredName || ref.parentReferral?.referredEmail}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={ref.status === 'PAID' ? 'default' : 'secondary'}>
                          {ref.status}
                        </Badge>
                        {ref.earnings.length > 0 && (
                          <div className="font-bold text-green-600">
                            ${ref.earnings[0].amount.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="emails">
          <Card>
            <CardHeader>
              <CardTitle>Email Follow-Up Templates</CardTitle>
              <p className="text-sm text-muted-foreground">
                Use these 5 proven email templates to follow up with referrals who haven't paid yet
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {EMAIL_TEMPLATES.map((template, index) => (
                  <div key={template.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-bold text-lg">Email {index + 1}</div>
                        <div className="text-sm font-medium text-muted-foreground">
                          {template.subject}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => copyEmailTemplate(template)}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Template
                      </Button>
                    </div>
                    <div className="bg-muted p-4 rounded text-sm font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
                      {template.body}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Replace [Name] and [Your Name] with actual names. Your referral link will be automatically inserted.
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Earnings History */}
      <Card>
        <CardHeader>
          <CardTitle>Earnings History</CardTitle>
        </CardHeader>
        <CardContent>
          {data.earnings.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No earnings yet. Start referring to earn commissions!
            </p>
          ) : (
            <div className="space-y-2">
              {data.earnings.map((earning: any) => (
                <div key={earning.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">
                      {earning.referral.referredName || earning.referral.referredEmail}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Level {earning.level} • {earning.percentage}% commission
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant={earning.status === 'PAID' ? 'default' : 'secondary'}>
                      {earning.status}
                    </Badge>
                    <div className="text-right">
                      <div className="font-bold text-lg text-green-600">
                        ${earning.amount.toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        from ${earning.baseAmount}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
