'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, AlertCircle, Award, ExternalLink, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

type CertificateData = {
  valid: boolean
  certificate?: {
    certificateId: string
    studentName: string
    courseName: string
    completionDate: string
    issuer: string
  }
  error?: string
}

export function CertificateVerificationClient({ code }: { code: string }) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<CertificateData | null>(null)

  useEffect(() => {
    verifyCertificate()
  }, [code])

  const verifyCertificate = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/certificates/verify/${code}`)
      const result = await response.json()

      if (response.ok) {
        setData(result)
      } else {
        setData({ valid: false, error: result.error })
      }
    } catch (error) {
      console.error('Verification error:', error)
      setData({ valid: false, error: 'Failed to verify certificate' })
    } finally {
      setLoading(false)
    }
  }

  const shareOnLinkedIn = () => {
    if (!data || !data.certificate) return

    const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=Section 8 Real Estate Certification&organizationId=Section8 Cashflow Academy&issueYear=${new Date(data.certificate.completionDate).getFullYear()}&issueMonth=${new Date(data.certificate.completionDate).getMonth() + 1}&certUrl=${encodeURIComponent(window.location.href)}&certId=${data.certificate.certificateId}`
    
    window.open(linkedInUrl, '_blank')
    toast.success('Opening LinkedIn to share this certificate')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {loading ? (
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Verifying certificate...</p>
            </CardContent>
          </Card>
        ) : data?.valid ? (
          <Card className="border-2 border-green-500">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-3xl mb-2">Certificate Verified</CardTitle>
              <CardDescription>
                This certificate is authentic and has been issued by {data.certificate?.issuer}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Certificate Badge */}
              <div className="bg-gradient-to-br from-[#8B1A1A] to-[#B8860B] p-6 rounded-lg text-white shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                  <Award className="h-8 w-8" />
                  <div>
                    <h3 className="text-xl font-bold">Certificate of Completion</h3>
                    <p className="text-sm opacity-90">Section8 Cashflow Academy</p>
                  </div>
                </div>
                <div className="border-t border-white/20 pt-4 space-y-2">
                  <p className="text-2xl font-bold">{data.certificate?.studentName}</p>
                  <p className="opacity-90">{data.certificate?.courseName}</p>
                </div>
              </div>

              {/* Certificate Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Certificate ID</p>
                  <p className="font-mono text-sm font-medium">{data.certificate?.certificateId}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Issue Date</p>
                  <p className="font-medium">
                    {data.certificate?.completionDate && new Date(data.certificate.completionDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Issued By</p>
                  <p className="font-medium">{data.certificate?.issuer}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="secondary" className="bg-green-500">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                </div>
              </div>

              {/* Verification Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                      Verification Information
                    </h4>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      This certificate has been verified as authentic. It was issued by Section8 Cashflow Academy
                      to {data.certificate?.studentName} upon successful completion of {data.certificate?.courseName}.
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={shareOnLinkedIn}
                  className="flex-1"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share on LinkedIn
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    toast.success('Verification link copied!')
                  }}
                  className="flex-1"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Copy Link
                </Button>
              </div>

              <div className="text-center pt-4">
                <Link href="/" className="text-sm text-muted-foreground hover:underline">
                  Visit Section8 Cashflow Academy
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-2 border-red-500">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                <XCircle className="h-12 w-12 text-red-600 dark:text-red-400" />
              </div>
              <CardTitle className="text-3xl mb-2">Certificate Not Valid</CardTitle>
              <CardDescription>
                {data?.error || 'We could not verify this certificate'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-900 dark:text-red-100 mb-1">
                      Verification Failed
                    </h4>
                    <p className="text-sm text-red-800 dark:text-red-200">
                      This certificate could not be verified. Possible reasons:
                    </p>
                    <ul className="text-sm text-red-800 dark:text-red-200 list-disc list-inside mt-2">
                      <li>The certificate ID is invalid or incorrect</li>
                      <li>The certificate has been revoked or deactivated</li>
                      <li>The certificate has not been activated by an administrator</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  If you believe this is an error, please contact support
                </p>
                <Link href="/support">
                  <Button variant="outline">Contact Support</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
