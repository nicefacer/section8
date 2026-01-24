'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from '@/components/ui/dialog'
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { 
  FolderOpen, 
  Eye, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  FileText,
  Download,
  Filter
} from 'lucide-react'
import { NavHeader } from '@/components/nav-header'

interface PortfolioFile {
  id: string
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
  description?: string
  uploadedAt: string
}

interface PortfolioSubmission {
  id: string
  title: string
  description?: string
  propertyAddress?: string
  propertyType?: string
  dealValue?: number
  status: string
  submittedAt?: string
  reviewedAt?: string
  feedback?: string
  score?: number
  createdAt: string
  updatedAt: string
  user: {
    id: string
    name: string
    email: string
  }
  files: PortfolioFile[]
}

export default function AdminPortfoliosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [submissions, setSubmissions] = useState<PortfolioSubmission[]>([])
  const [filteredSubmissions, setFilteredSubmissions] = useState<PortfolioSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewSubmission, setReviewSubmission] = useState<PortfolioSubmission | null>(null)
  const [saving, setSaving] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Review form
  const [reviewData, setReviewData] = useState({
    status: '',
    feedback: '',
    score: ''
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      const userRole = (session?.user as any)?.role
      if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
        router.push('/dashboard')
      } else {
        fetchSubmissions()
      }
    }
  }, [status, router, session])

  useEffect(() => {
    filterSubmissions()
  }, [submissions, statusFilter, searchQuery])

  const fetchSubmissions = async () => {
    try {
      const response = await fetch('/api/admin/portfolios')
      if (response.ok) {
        const data = await response.json()
        setSubmissions(data)
      }
    } catch (error) {
      console.error('Error fetching submissions:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterSubmissions = () => {
    let filtered = submissions

    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => s.status === statusFilter)
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(s => 
        s.title.toLowerCase().includes(query) ||
        s.user.name?.toLowerCase().includes(query) ||
        s.user.email.toLowerCase().includes(query) ||
        s.propertyAddress?.toLowerCase().includes(query)
      )
    }

    setFilteredSubmissions(filtered)
  }

  const handleReview = (submission: PortfolioSubmission) => {
    setReviewSubmission(submission)
    setReviewData({
      status: submission.status,
      feedback: submission.feedback || '',
      score: submission.score?.toString() || ''
    })
  }

  const handleSubmitReview = async () => {
    if (!reviewSubmission) return

    setSaving(true)
    try {
      const response = await fetch('/api/admin/portfolios/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: reviewSubmission.id,
          status: reviewData.status,
          feedback: reviewData.feedback,
          score: reviewData.score ? parseInt(reviewData.score) : null
        })
      })

      if (response.ok) {
        setReviewSubmission(null)
        fetchSubmissions()
      } else {
        alert('Failed to submit review')
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Failed to submit review')
    } finally {
      setSaving(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; icon: any; label: string; color: string }> = {
      DRAFT: { variant: 'secondary', icon: FileText, label: 'Draft', color: 'text-gray-600' },
      SUBMITTED: { variant: 'default', icon: Clock, label: 'Pending Review', color: 'text-blue-600' },
      UNDER_REVIEW: { variant: 'default', icon: Clock, label: 'Under Review', color: 'text-yellow-600' },
      APPROVED: { variant: 'default', icon: CheckCircle, label: 'Approved', color: 'text-green-600' },
      NEEDS_REVISION: { variant: 'destructive', icon: AlertCircle, label: 'Needs Revision', color: 'text-red-600' }
    }

    const config = variants[status] || variants.DRAFT
    const Icon = config.icon

    return (
      <Badge variant={config.variant as any} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    )
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Portfolio Submissions</h1>
          <p className="text-muted-foreground">
            Review and provide feedback on student portfolio submissions
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="search">Search</Label>
                <Input
                  id="search"
                  placeholder="Search by student, title, or address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="w-full md:w-48">
                <Label htmlFor="status">Status Filter</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Submissions</SelectItem>
                    <SelectItem value="SUBMITTED">Pending Review</SelectItem>
                    <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="NEEDS_REVISION">Needs Revision</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{submissions.length}</div>
              <p className="text-sm text-muted-foreground">Total Submissions</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">
                {submissions.filter(s => s.status === 'SUBMITTED').length}
              </div>
              <p className="text-sm text-muted-foreground">Pending Review</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">
                {submissions.filter(s => s.status === 'APPROVED').length}
              </div>
              <p className="text-sm text-muted-foreground">Approved</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-600">
                {submissions.filter(s => s.status === 'NEEDS_REVISION').length}
              </div>
              <p className="text-sm text-muted-foreground">Needs Revision</p>
            </CardContent>
          </Card>
        </div>

        {/* Submissions Table */}
        {filteredSubmissions.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <FolderOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Submissions Found</h3>
              <p className="text-muted-foreground">
                {statusFilter !== 'all' || searchQuery 
                  ? 'Try adjusting your filters' 
                  : 'No portfolio submissions yet'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Deal Value</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{submission.user.name}</div>
                        <div className="text-xs text-muted-foreground">{submission.user.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{submission.title}</TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm">{submission.propertyAddress || '-'}</div>
                        <div className="text-xs text-muted-foreground">{submission.propertyType || '-'}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {submission.dealValue ? `$${submission.dealValue.toLocaleString()}` : '-'}
                    </TableCell>
                    <TableCell>{getStatusBadge(submission.status)}</TableCell>
                    <TableCell>
                      {submission.score !== null && submission.score !== undefined ? (
                        <span className="font-bold text-green-600">{submission.score}/100</span>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      {submission.submittedAt 
                        ? new Date(submission.submittedAt).toLocaleDateString()
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReview(submission)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Review
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </main>

      {/* Review Dialog */}
      {reviewSubmission && (
        <Dialog open={!!reviewSubmission} onOpenChange={() => setReviewSubmission(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Review Portfolio Submission</DialogTitle>
              <DialogDescription>
                Student: {reviewSubmission.user.name} ({reviewSubmission.user.email})
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Submission Details */}
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-bold text-lg mb-3">{reviewSubmission.title}</h3>
                
                {reviewSubmission.description && (
                  <div className="mb-3">
                    <h4 className="font-semibold text-sm mb-1">Description:</h4>
                    <p className="text-sm text-muted-foreground">{reviewSubmission.description}</p>
                  </div>
                )}

                <div className="grid md:grid-cols-3 gap-3 text-sm">
                  {reviewSubmission.propertyAddress && (
                    <div>
                      <span className="font-semibold">Address:</span> {reviewSubmission.propertyAddress}
                    </div>
                  )}
                  {reviewSubmission.propertyType && (
                    <div>
                      <span className="font-semibold">Type:</span> {reviewSubmission.propertyType}
                    </div>
                  )}
                  {reviewSubmission.dealValue && (
                    <div>
                      <span className="font-semibold">Value:</span> ${reviewSubmission.dealValue.toLocaleString()}
                    </div>
                  )}
                </div>
              </div>

              {/* Files */}
              {reviewSubmission.files.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Attachments ({reviewSubmission.files.length})</h4>
                  <div className="space-y-2">
                    {reviewSubmission.files.map((file) => (
                      <div key={file.id} className="flex items-center justify-between bg-muted p-3 rounded">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{file.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.fileSize / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <a href={file.fileUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4" />
                          </a>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Review Form */}
              <div className="border-t pt-6 space-y-4">
                <h4 className="font-semibold text-lg">Your Review</h4>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="review-status">Status *</Label>
                    <Select 
                      value={reviewData.status} 
                      onValueChange={(value) => setReviewData({ ...reviewData, status: value })}
                    >
                      <SelectTrigger id="review-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="NEEDS_REVISION">Needs Revision</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="score">Score (0-100)</Label>
                    <Input
                      id="score"
                      type="number"
                      min="0"
                      max="100"
                      value={reviewData.score}
                      onChange={(e) => setReviewData({ ...reviewData, score: e.target.value })}
                      placeholder="85"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="feedback">Feedback</Label>
                  <Textarea
                    id="feedback"
                    value={reviewData.feedback}
                    onChange={(e) => setReviewData({ ...reviewData, feedback: e.target.value })}
                    placeholder="Provide constructive feedback for the student..."
                    rows={6}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setReviewSubmission(null)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitReview} disabled={saving || !reviewData.status}>
                {saving ? 'Saving...' : 'Submit Review'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
