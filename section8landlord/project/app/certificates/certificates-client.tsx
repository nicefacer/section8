'use client'

import { useState, useRef } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Progress } from '@/components/ui/progress'
import { Award, Download, ExternalLink, Share2, Lock, CheckCircle, Clock, CreditCard, Printer, MapPin } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

type Certificate = {
  id: string
  certificateId: string
  courseName: string
  studentName: string
  completionDate: string
  hasPaid: boolean
  isActive: boolean
  verificationCode: string | null
  downloadCount?: number
}

type CompletionStats = {
  completedLessons: number
  totalLessons: number
  passedQuizzes: number
  totalQuizzes: number
}

type Props = {
  certificate: Certificate | null
  isEligible: boolean
  userName: string
  userEmail: string
  completionStats: CompletionStats
}

export function CertificatesClient({ certificate, isEligible, userName, userEmail, completionStats }: Props) {
  const router = useRouter()
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [certificateType, setCertificateType] = useState<'digital' | 'physical'>('digital')
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  })

  const handlePrintCertificate = () => {
    if (!isEligible) {
      toast.error('Please complete all modules and quizzes first')
      return
    }

    if (!certificate || !certificate.hasPaid) {
      setShowPaymentDialog(true)
      return
    }

    if (!certificate.isActive) {
      toast.warning('Your certificate is pending admin activation. You will be notified once activated.')
      return
    }

    // Certificate is paid and active, allow download/print
    handleDownload()
  }

  const handlePayment = async () => {
    if (!paymentForm.cardNumber || !paymentForm.cardName || !paymentForm.expiry || !paymentForm.cvv) {
      toast.error('Please fill in all payment details')
      return
    }

    setProcessing(true)

    try {
      const amount = certificateType === 'digital' ? 49.99 : 99.99
      
      const response = await fetch('/api/certificates/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod: 'Credit Card',
          amount,
          certificateType,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success(data.message || 'Payment successful! Your certificate will be activated within 24 hours.')
        setShowPaymentDialog(false)
        router.refresh()
      } else {
        toast.error(data.error || 'Payment failed')
      }
    } catch (error) {
      console.error('Payment error:', error)
      toast.error('Failed to process payment')
    } finally {
      setProcessing(false)
    }
  }

  const handleDownload = async () => {
    if (!certificate) return

    try {
      // Update download count
      await fetch(`/api/certificates/${certificate.id}/download`, {
        method: 'POST',
      })

      // Generate and download certificate
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        const completionDate = new Date(certificate.completionDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Certificate - ${certificate.studentName}</title>
            <style>
              @page { size: landscape; margin: 0; }
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { 
                margin: 0; 
                padding: 0; 
                font-family: 'Georgia', serif; 
                background: linear-gradient(135deg, #8B1A1A 0%, #6B1010 50%, #4B0808 100%);
                min-height: 100vh; 
                display: flex; 
                justify-content: center; 
                align-items: center; 
              }
              .certificate-container {
                width: 1056px;
                height: 816px;
                background: linear-gradient(135deg, #8B1A1A 0%, #B8860B 100%);
                padding: 0;
                position: relative;
              }
              .certificate-inner {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 95%;
                height: 90%;
                background: linear-gradient(to bottom, #F5F5DC 0%, #FFFFFF 40%, #FFFFFF 60%, #F5F5DC 100%);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 60px 80px;
              }
              .header-banner {
                width: 100%;
                background: linear-gradient(135deg, #8B1A1A 0%, #6B1010 100%);
                padding: 20px;
                text-align: center;
                margin-bottom: 40px;
                clip-path: polygon(0 0, 100% 0, 95% 100%, 5% 100%);
              }
              .header-title {
                color: #FFFFFF;
                font-size: 28px;
                font-weight: bold;
                letter-spacing: 2px;
                text-transform: uppercase;
              }
              .main-title {
                font-size: 56px;
                color: #1a1a1a;
                margin-bottom: 10px;
                font-weight: bold;
                letter-spacing: 8px;
                text-align: center;
              }
              .sub-title {
                font-size: 20px;
                color: #B8860B;
                letter-spacing: 6px;
                text-transform: uppercase;
                margin-bottom: 50px;
                text-align: center;
              }
              .student-name-container {
                width: 100%;
                text-align: center;
                margin: 30px 0 40px 0;
              }
              .student-name {
                font-size: 52px;
                color: #1a1a1a;
                font-weight: 900;
                font-style: normal;
                margin: 0;
                padding: 20px 0;
                text-transform: uppercase;
                letter-spacing: 3px;
                display: inline-block;
              }
              .yellow-line {
                width: 70%;
                height: 4px;
                background: linear-gradient(to right, transparent, #B8860B 20%, #FFD700 50%, #B8860B 80%, transparent);
                margin: 20px auto;
                box-shadow: 0 2px 4px rgba(184, 134, 11, 0.3);
              }
              .certificate-text {
                font-size: 17px;
                color: #333;
                text-align: center;
                line-height: 1.8;
                margin: 20px 0;
                max-width: 800px;
              }
              .course-name {
                font-size: 22px;
                font-weight: bold;
                color: #8B1A1A;
                margin: 10px 0;
              }
              .footer {
                display: flex;
                justify-content: space-between;
                width: 100%;
                margin-top: 50px;
                padding-top: 30px;
                border-top: 2px solid #B8860B;
              }
              .signature-block {
                text-align: center;
                flex: 1;
              }
              .signature-line {
                border-top: 2px solid #333;
                width: 250px;
                margin: 0 auto 10px;
                padding-top: 5px;
              }
              .signature-name {
                font-size: 18px;
                font-weight: bold;
                color: #1a1a1a;
              }
              .signature-title {
                font-size: 14px;
                color: #666;
                font-style: italic;
              }
              .seal {
                position: absolute;
                bottom: 100px;
                left: 80px;
                width: 120px;
                height: 120px;
                border-radius: 50%;
                background: radial-gradient(circle, #FFD700 0%, #B8860B 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                border: 4px solid #8B1A1A;
                box-shadow: 0 4px 8px rgba(0,0,0,0.3);
              }
              .seal-text {
                font-size: 12px;
                color: #8B1A1A;
                font-weight: bold;
                text-align: center;
              }
              .cert-id {
                position: absolute;
                bottom: 30px;
                right: 80px;
                font-size: 12px;
                color: #666;
                font-family: 'Courier New', monospace;
              }
              @media print {
                body { background: white; }
                .certificate-container { box-shadow: none; }
              }
            </style>
          </head>
          <body>
            <div class="certificate-container">
              <div class="certificate-inner">
                <div class="header-banner">
                  <div class="header-title">Section8 Cashflow Academy</div>
                </div>
                
                <div class="main-title">CERTIFICATE OF</div>
                <div class="main-title">COMPLETION</div>
                <div class="sub-title">CONGRATULATIONS</div>
                
                <div class="student-name-container">
                  <div class="student-name">${certificate.studentName}</div>
                </div>
                
                <div class="yellow-line"></div>
                
                <div class="certificate-text">
                  This is to certify that the bearer have successfully complete Section 8 Real Estate Course.<br>
                  By continuing to learn, you have expanded your perspective, sharpened your skill, and<br>
                  make your self even more in demand. in section 8 real estate business
                </div>
                
                <div class="course-name">The Section 8 Landlord Cashflow Academy™</div>
                
                <div class="footer">
                  <div class="signature-block">
                    <div class="signature-line"></div>
                    <div class="signature-name">RUFUS STEWART</div>
                    <div class="signature-title">Course Director</div>
                  </div>
                  <div class="signature-block">
                    <div class="signature-line"></div>
                    <div class="signature-name">DONNA STROUPE</div>
                    <div class="signature-title">Associate Director</div>
                  </div>
                </div>
                
                <div class="seal">
                  <div class="seal-text">VERIFIED<br>CERTIFICATE</div>
                </div>
                
                <div class="cert-id">
                  Certificate ID: ${certificate.certificateId}<br>
                  Issued: ${completionDate}<br>
                  Verify: ${window.location.origin}/certificates/verify/${certificate.verificationCode}
                </div>
              </div>
            </div>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                }, 500);
              }
            </script>
          </body>
          </html>
        `)
        printWindow.document.close()
      }

      toast.success('Certificate opened in new window. Ready to print!')
    } catch (error) {
      console.error('Download error:', error)
      toast.error('Failed to generate certificate')
    }
  }

  const shareOnLinkedIn = () => {
    if (!certificate) return

    const url = `${window.location.origin}/certificates/verify/${certificate.verificationCode}`
    const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=Section 8 Real Estate Certification&organizationId=Section8 Cashflow Academy&issueYear=${new Date(certificate.completionDate).getFullYear()}&issueMonth=${new Date(certificate.completionDate).getMonth() + 1}&certUrl=${encodeURIComponent(url)}&certId=${certificate.certificateId}`
    
    window.open(linkedInUrl, '_blank')
    toast.success('Opening LinkedIn to share your certificate')
  }

  const completionPercentage = Math.round(
    ((completionStats.completedLessons + completionStats.passedQuizzes) /
      (completionStats.totalLessons + completionStats.totalQuizzes)) *
      100
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      
      <div className="container mx-auto px-4 py-8 pt-24">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Your Certificate</h1>
            <p className="text-muted-foreground">
              Complete all modules to earn your Section 8 Real Estate Certificate
            </p>
          </div>

          {/* Progress Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-6 w-6 text-primary" />
                Course Completion Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm font-medium">{completionPercentage}%</span>
                </div>
                <Progress value={completionPercentage} className="h-3" />
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${completionStats.completedLessons >= completionStats.totalLessons ? 'bg-green-500' : 'bg-yellow-500'}`} />
                  <span className="text-sm">
                    Lessons: {completionStats.completedLessons}/{completionStats.totalLessons}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${completionStats.passedQuizzes >= completionStats.totalQuizzes ? 'bg-green-500' : 'bg-yellow-500'}`} />
                  <span className="text-sm">
                    Quizzes: {completionStats.passedQuizzes}/{completionStats.totalQuizzes}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Certificate Preview */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Certificate Preview</CardTitle>
              <CardDescription>
                This is how your certificate will look when printed
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Certificate Preview - Matching the attached image */}
              <div className="relative w-full aspect-[4/3] bg-gradient-to-br from-[#8B1A1A] to-[#B8860B] p-4 rounded-lg shadow-2xl">
                <div className="absolute inset-4 bg-gradient-to-b from-[#F5F5DC] via-white to-[#F5F5DC] flex flex-col items-center justify-center p-8">
                  {/* Header */}
                  <div className="w-full bg-gradient-to-r from-[#8B1A1A] to-[#6B1010] text-white py-3 px-6 text-center mb-6" style={{ clipPath: 'polygon(0 0, 100% 0, 95% 100%, 5% 100%)' }}>
                    <h2 className="text-xl font-bold tracking-wider">Section8 Cashflow Academy</h2>
                  </div>

                  {/* Main Title */}
                  <h1 className="text-5xl font-bold text-gray-900 mb-1 tracking-widest">CERTIFICATE OF</h1>
                  <h1 className="text-5xl font-bold text-gray-900 mb-2 tracking-widest">COMPLETION</h1>
                  <p className="text-lg text-[#B8860B] tracking-[0.3em] mb-6">CONGRATULATIONS</p>

                  {/* Student Name - Very Bold and Big */}
                  <div className="w-full text-center my-4">
                    <h2 className="text-5xl font-black text-gray-900 uppercase tracking-wide" style={{ fontWeight: 900 }}>
                      {userName}
                    </h2>
                  </div>

                  {/* Yellow Line */}
                  <div className="w-2/3 h-1 bg-gradient-to-r from-transparent via-[#FFD700] to-transparent my-4 shadow-md"></div>

                  {/* Certificate Text */}
                  <div className="text-center text-sm leading-relaxed mb-3 max-w-2xl">
                    <p className="italic">
                      This is to certify that the bearer have successfully complete Section 8 Real Estate Course.
                      By continuing to learn, you have expanded your perspective, sharpened your skill, and
                      make your self even more in demand. in section 8 real estate business
                    </p>
                  </div>

                  {/* Signatures */}
                  <div className="flex justify-around w-full mt-6 pt-4 border-t-2 border-[#B8860B]">
                    <div className="text-center">
                      <div className="border-t-2 border-gray-800 w-48 mb-1"></div>
                      <p className="font-bold text-sm">RUFUS STEWART</p>
                      <p className="text-xs italic text-gray-600">Course Director</p>
                    </div>
                    <div className="text-center">
                      <div className="border-t-2 border-gray-800 w-48 mb-1"></div>
                      <p className="font-bold text-sm">DONNA STROUPE</p>
                      <p className="text-xs italic text-gray-600">Associate Director</p>
                    </div>
                  </div>

                  {/* Seal */}
                  <div className="absolute bottom-8 left-8 w-20 h-20 rounded-full bg-gradient-to-br from-[#FFD700] to-[#B8860B] border-4 border-[#8B1A1A] flex items-center justify-center shadow-lg">
                    <Award className="h-10 w-10 text-[#8B1A1A]" />
                  </div>

                  {/* Certificate ID */}
                  {certificate && (
                    <div className="absolute bottom-4 right-8 text-xs text-gray-600 font-mono text-right">
                      <p>ID: {certificate.certificateId}</p>
                      <p>{new Date(certificate.completionDate).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Status and Actions */}
              <div className="mt-6 space-y-4">
                {!isEligible && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Lock className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                          Complete All Requirements
                        </h4>
                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                          You must complete all {completionStats.totalLessons} lessons and pass all {completionStats.totalQuizzes} quizzes to unlock your certificate.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {isEligible && !certificate && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                          Congratulations! You're Eligible
                        </h4>
                        <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                          You've completed all requirements. Purchase your certificate to download and share it.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {certificate && !certificate.hasPaid && (
                  <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <CreditCard className="h-5 w-5 text-orange-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">
                          Payment Required
                        </h4>
                        <p className="text-sm text-orange-800 dark:text-orange-200">
                          Complete payment to activate your certificate.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {certificate && certificate.hasPaid && !certificate.isActive && (
                  <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-purple-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-1">
                          Pending Activation
                        </h4>
                        <p className="text-sm text-purple-800 dark:text-purple-200">
                          Your payment has been received. Your certificate will be activated by our admin team within 24 hours.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {certificate && certificate.isActive && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                          Certificate Active
                        </h4>
                        <p className="text-sm text-green-800 dark:text-green-200 mb-3">
                          Your certificate is ready to download and share!
                        </p>
                        {certificate.downloadCount !== undefined && certificate.downloadCount > 0 && (
                          <p className="text-xs text-green-700 dark:text-green-300">
                            Downloaded {certificate.downloadCount} time(s)
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 flex-wrap">
                  <Button
                    size="lg"
                    onClick={handlePrintCertificate}
                    disabled={!isEligible}
                    className="flex-1 min-w-[200px]"
                  >
                    <Printer className="h-5 w-5 mr-2" />
                    {!certificate || !certificate.hasPaid
                      ? 'Get Certificate'
                      : certificate.isActive
                      ? 'Print Certificate'
                      : 'Pending Activation'}
                  </Button>

                  {certificate && certificate.isActive && (
                    <>
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={shareOnLinkedIn}
                        className="flex-1 min-w-[200px]"
                      >
                        <Share2 className="h-5 w-5 mr-2" />
                        Share on LinkedIn
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={() => {
                          const url = `${window.location.origin}/certificates/verify/${certificate.verificationCode}`
                          navigator.clipboard.writeText(url)
                          toast.success('Verification link copied!')
                        }}
                        className="flex-1 min-w-[200px]"
                      >
                        <ExternalLink className="h-5 w-5 mr-2" />
                        Copy Verification Link
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-6 w-6" />
              Certificate Payment
            </DialogTitle>
            <DialogDescription>
              Choose your certificate type and complete payment to activate your certificate
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Certificate Type Selection */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Select Certificate Type</Label>
              <RadioGroup value={certificateType} onValueChange={(value: any) => setCertificateType(value)}>
                <div className="flex items-start space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="digital" id="digital" />
                  <div className="flex-1">
                    <Label htmlFor="digital" className="cursor-pointer font-semibold">
                      Digital Certificate - $49.99
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Instant download, shareable on LinkedIn, with verification link
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent">
                  <RadioGroupItem value="physical" id="physical" />
                  <div className="flex-1">
                    <Label htmlFor="physical" className="cursor-pointer font-semibold">
                      Physical Certificate - $99.99
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Includes digital certificate PLUS professionally printed certificate mailed to you
                    </p>
                  </div>
                </div>
              </RadioGroup>
            </div>

            {/* Payment Form */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="font-semibold">Payment Information</h3>
              
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cardName">Cardholder Name</Label>
                  <Input
                    id="cardName"
                    placeholder="John Doe"
                    value={paymentForm.cardName}
                    onChange={(e) => setPaymentForm({ ...paymentForm, cardName: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    value={paymentForm.cardNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim()
                      setPaymentForm({ ...paymentForm, cardNumber: value })
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={paymentForm.expiry}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, '')
                        if (value.length >= 2) {
                          value = value.slice(0, 2) + '/' + value.slice(2, 4)
                        }
                        setPaymentForm({ ...paymentForm, expiry: value })
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      maxLength={4}
                      type="password"
                      value={paymentForm.cvv}
                      onChange={(e) => setPaymentForm({ ...paymentForm, cvv: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address (for physical certificates) */}
            {certificateType === 'physical' && (
              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Shipping Address
                </h3>
                
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="address">Street Address</Label>
                    <Input
                      id="address"
                      placeholder="123 Main St"
                      value={paymentForm.address}
                      onChange={(e) => setPaymentForm({ ...paymentForm, address: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        placeholder="New York"
                        value={paymentForm.city}
                        onChange={(e) => setPaymentForm({ ...paymentForm, city: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        placeholder="NY"
                        value={paymentForm.state}
                        onChange={(e) => setPaymentForm({ ...paymentForm, state: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      placeholder="10001"
                      value={paymentForm.zipCode}
                      onChange={(e) => setPaymentForm({ ...paymentForm, zipCode: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span>Certificate Type:</span>
                <span className="font-semibold capitalize">{certificateType}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span>${certificateType === 'digital' ? '49.99' : '99.99'}</span>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={handlePayment}
              disabled={processing}
            >
              {processing ? (
                <>Processing...</>
              ) : (
                <>
                  <CreditCard className="h-5 w-5 mr-2" />
                  Complete Payment ${certificateType === 'digital' ? '49.99' : '99.99'}
                </>
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Your certificate will be activated by admin within 24 hours after payment verification
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
