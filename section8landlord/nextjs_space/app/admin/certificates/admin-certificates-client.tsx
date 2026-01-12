'use client'

import { useState, useEffect } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Award, CheckCircle, Clock, XCircle, Search, Download, Eye, Filter } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

type Certificate = {
  id: string
  certificateId: string
  courseName: string
  studentName: string
  completionDate: string
  hasPaid: boolean
  paymentDate: string | null
  paymentAmount: number | null
  paymentMethod: string | null
  isActive: boolean
  activatedBy: string | null
  activatedAt: string | null
  verificationCode: string
  downloadCount: number
  createdAt: string
  user: {
    id: string
    name: string
    email: string
  }
}

export function AdminCertificatesClient() {
  const router = useRouter()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [filteredCertificates, setFilteredCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'active' | 'unpaid'>('all')
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [activating, setActivating] = useState(false)

  useEffect(() => {
    fetchCertificates()
  }, [])

  useEffect(() => {
    filterCertificates()
  }, [searchQuery, filterStatus, certificates])

  const fetchCertificates = async () => {
    try {
      const response = await fetch('/api/admin/certificates')
      const data = await response.json()
      
      if (response.ok) {
        setCertificates(data.certificates)
      } else {
        toast.error('Failed to fetch certificates')
      }
    } catch (error) {
      console.error('Failed to fetch certificates:', error)
      toast.error('Failed to fetch certificates')
    } finally {
      setLoading(false)
    }
  }

  const filterCertificates = () => {
    let filtered = certificates

    // Apply status filter
    if (filterStatus === 'pending') {
      filtered = filtered.filter(cert => cert.hasPaid && !cert.isActive)
    } else if (filterStatus === 'active') {
      filtered = filtered.filter(cert => cert.isActive)
    } else if (filterStatus === 'unpaid') {
      filtered = filtered.filter(cert => !cert.hasPaid)
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(cert =>
        cert.studentName.toLowerCase().includes(query) ||
        cert.certificateId.toLowerCase().includes(query) ||
        cert.user.email.toLowerCase().includes(query)
      )
    }

    setFilteredCertificates(filtered)
  }

  const handleActivate = async (certificateId: string, activate: boolean) => {
    setActivating(true)
    try {
      const response = await fetch(`/api/admin/certificates/${certificateId}/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: activate }),
      })

      if (response.ok) {
        toast.success(activate ? 'Certificate activated!' : 'Certificate deactivated')
        fetchCertificates()
        setShowDetailsDialog(false)
      } else {
        toast.error('Failed to update certificate')
      }
    } catch (error) {
      console.error('Activation error:', error)
      toast.error('Failed to update certificate')
    } finally {
      setActivating(false)
    }
  }

  const viewCertificateDetails = (certificate: Certificate) => {
    setSelectedCertificate(certificate)
    setShowDetailsDialog(true)
  }

  const getStatusBadge = (certificate: Certificate) => {
    if (!certificate.hasPaid) {
      return <Badge variant="secondary" className="bg-gray-500">Unpaid</Badge>
    }
    if (certificate.isActive) {
      return <Badge variant="secondary" className="bg-green-500">Active</Badge>
    }
    return <Badge variant="secondary" className="bg-yellow-500">Pending</Badge>
  }

  const stats = {
    total: certificates.length,
    pending: certificates.filter(cert => cert.hasPaid && !cert.isActive).length,
    active: certificates.filter(cert => cert.isActive).length,
    unpaid: certificates.filter(cert => !cert.hasPaid).length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <NavHeader />
      
      <div className="container mx-auto px-4 py-8 pt-24">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Certificate Management</h1>
            <p className="text-muted-foreground">
              Review, verify, and activate student certificates
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Certificates</p>
                    <p className="text-3xl font-bold">{stats.total}</p>
                  </div>
                  <Award className="h-10 w-10 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Activation</p>
                    <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                  </div>
                  <Clock className="h-10 w-10 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active</p>
                    <p className="text-3xl font-bold text-green-600">{stats.active}</p>
                  </div>
                  <CheckCircle className="h-10 w-10 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Unpaid</p>
                    <p className="text-3xl font-bold text-gray-600">{stats.unpaid}</p>
                  </div>
                  <XCircle className="h-10 w-10 text-gray-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email, or certificate ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={filterStatus === 'all' ? 'default' : 'outline'}
                    onClick={() => setFilterStatus('all')}
                  >
                    All
                  </Button>
                  <Button
                    variant={filterStatus === 'pending' ? 'default' : 'outline'}
                    onClick={() => setFilterStatus('pending')}
                  >
                    Pending ({stats.pending})
                  </Button>
                  <Button
                    variant={filterStatus === 'active' ? 'default' : 'outline'}
                    onClick={() => setFilterStatus('active')}
                  >
                    Active ({stats.active})
                  </Button>
                  <Button
                    variant={filterStatus === 'unpaid' ? 'default' : 'outline'}
                    onClick={() => setFilterStatus('unpaid')}
                  >
                    Unpaid ({stats.unpaid})
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Certificates Table */}
          <Card>
            <CardHeader>
              <CardTitle>Certificates</CardTitle>
              <CardDescription>
                Showing {filteredCertificates.length} of {certificates.length} certificates
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Loading certificates...</div>
              ) : filteredCertificates.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No certificates found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Certificate ID</TableHead>
                        <TableHead>Completion Date</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Downloads</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCertificates.map((cert) => (
                        <TableRow key={cert.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{cert.studentName}</p>
                              <p className="text-xs text-muted-foreground">{cert.user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{cert.certificateId}</TableCell>
                          <TableCell>
                            {new Date(cert.completionDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {cert.hasPaid ? (
                              <div className="text-xs">
                                <p className="text-green-600 font-medium">${cert.paymentAmount?.toFixed(2)}</p>
                                <p className="text-muted-foreground">
                                  {cert.paymentDate && new Date(cert.paymentDate).toLocaleDateString()}
                                </p>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-500">Not paid</span>
                            )}
                          </TableCell>
                          <TableCell>{getStatusBadge(cert)}</TableCell>
                          <TableCell className="text-center">{cert.downloadCount}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => viewCertificateDetails(cert)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {cert.hasPaid && !cert.isActive && (
                                <Button
                                  size="sm"
                                  onClick={() => handleActivate(cert.id, true)}
                                  disabled={activating}
                                >
                                  Activate
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Certificate Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Certificate Details</DialogTitle>
            <DialogDescription>
              Review and manage certificate information
            </DialogDescription>
          </DialogHeader>

          {selectedCertificate && (
            <div className="space-y-6">
              {/* Student Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Student Name</Label>
                  <p className="text-lg font-medium">{selectedCertificate.studentName}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Email</Label>
                  <p className="text-lg">{selectedCertificate.user.email}</p>
                </div>
              </div>

              {/* Certificate Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Certificate ID</Label>
                  <p className="font-mono text-sm">{selectedCertificate.certificateId}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-muted-foreground">Completion Date</Label>
                  <p>{new Date(selectedCertificate.completionDate).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Payment Info */}
              {selectedCertificate.hasPaid && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Payment Information</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-semibold text-muted-foreground">Amount</Label>
                      <p className="text-green-600 font-medium">${selectedCertificate.paymentAmount?.toFixed(2)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-muted-foreground">Method</Label>
                      <p>{selectedCertificate.paymentMethod}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-muted-foreground">Payment Date</Label>
                      <p>{selectedCertificate.paymentDate && new Date(selectedCertificate.paymentDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Status Info */}
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Status Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold text-muted-foreground">Current Status</Label>
                    <p>{getStatusBadge(selectedCertificate)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-muted-foreground">Downloads</Label>
                    <p>{selectedCertificate.downloadCount} time(s)</p>
                  </div>
                </div>
                {selectedCertificate.isActive && selectedCertificate.activatedAt && (
                  <div className="mt-4">
                    <Label className="text-sm font-semibold text-muted-foreground">Activated</Label>
                    <p>{new Date(selectedCertificate.activatedAt).toLocaleString()}</p>
                  </div>
                )}
              </div>

              {/* Verification Link */}
              <div className="border-t pt-4">
                <Label className="text-sm font-semibold text-muted-foreground">Verification Link</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={`${window.location.origin}/certificates/verify/${selectedCertificate.verificationCode}`}
                    readOnly
                    className="font-mono text-xs"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/certificates/verify/${selectedCertificate.verificationCode}`)
                      toast.success('Link copied!')
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            {selectedCertificate && selectedCertificate.hasPaid && (
              <>
                {!selectedCertificate.isActive ? (
                  <Button
                    onClick={() => handleActivate(selectedCertificate.id, true)}
                    disabled={activating}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {activating ? 'Activating...' : 'Activate Certificate'}
                  </Button>
                ) : (
                  <Button
                    onClick={() => handleActivate(selectedCertificate.id, false)}
                    disabled={activating}
                    variant="destructive"
                  >
                    {activating ? 'Deactivating...' : 'Deactivate Certificate'}
                  </Button>
                )}
              </>
            )}
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}
