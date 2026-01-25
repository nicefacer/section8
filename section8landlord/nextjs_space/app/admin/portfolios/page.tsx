'use client'

import { useState, useEffect, useRef } from 'react'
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
  Filter,
  Send,
  Paperclip,
  X,
  User,
  Shield,
  MessageSquare,
  ArrowLeft,
  LayoutDashboard
} from 'lucide-react'
import { NavHeader } from '@/components/nav-header'
import { toast } from 'sonner'
import Link from 'next/link'

interface PortfolioFile {
  id: string
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
  description?: string
  uploadedAt: string
}

interface ReplyFile {
  id: string
  fileName: string
  fileUrl: string
  fileType: string
  fileSize: number
  uploadedAt: string
}

interface Reply {
  id: string
  message: string
  isAdminReply: boolean
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    role: string
  }
  files: ReplyFile[]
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

  // Conversation state
  const [replies, setReplies] = useState<Reply[]>([])
  const [loadingReplies, setLoadingReplies] = useState(false)
  const [replyMessage, setReplyMessage] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [sendingReply, setSendingReply] = useState(false)
  const [updateStatus, setUpdateStatus] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [newScore, setNewScore] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Review form (legacy, kept for compatibility)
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

  useEffect(() => {
    if (reviewSubmission) {
      fetchReplies(reviewSubmission.id)
      setNewStatus(reviewSubmission.status)
      setNewScore(reviewSubmission.score?.toString() || '')
    }
  }, [reviewSubmission])

  useEffect(() => {
    scrollToBottom()
  }, [replies])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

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

  const fetchReplies = async (submissionId: string) => {
    setLoadingReplies(true)
    try {
      const response = await fetch(`/api/portfolio/replies?submissionId=${submissionId}`)
      if (response.ok) {
        const data = await response.json()
        setReplies(data)
      }
    } catch (error) {
      console.error('Error fetching replies:', error)
    } finally {
      setLoadingReplies(false)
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
    setReplyMessage('')
    setSelectedFiles([])
    setUpdateStatus(false)
    setReviewData({
      status: submission.status,
      feedback: submission.feedback || '',
      score: submission.score?.toString() || ''
    })
  }

  const handleCloseReview = () => {
    setReviewSubmission(null)
    setReplies([])
    setReplyMessage('')
    setSelectedFiles([])
    setUpdateStatus(false)
    setNewStatus('')
    setNewScore('')
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setSelectedFiles(prev => [...prev, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSendReply = async () => {
    if (!reviewSubmission || (!replyMessage.trim() && selectedFiles.length === 0)) {
      toast.error('Please enter a message or attach files')
      return
    }

    setSendingReply(true)
    try {
      // Create reply
      const replyResponse = await fetch('/api/portfolio/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: reviewSubmission.id,
          message: replyMessage.trim() || 'Attached files for review.',
          updateStatus,
          newStatus: updateStatus ? newStatus : null,
          newScore: updateStatus && newScore ? parseInt(newScore) : null,
        }),
      })

      if (!replyResponse.ok) {
        throw new Error('Failed to send reply')
      }

      const reply = await replyResponse.json()

      // Upload files if any
      for (const file of selectedFiles) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('replyId', reply.id)

        await fetch('/api/portfolio/replies/upload', {
          method: 'POST',
          body: formData,
        })
      }

      // Refresh replies
      await fetchReplies(reviewSubmission.id)
      
      // Refresh submissions to update status
      await fetchSubmissions()

      // Update local submission state if status changed
      if (updateStatus && newStatus) {
        setReviewSubmission(prev => prev ? { ...prev, status: newStatus, score: newScore ? parseInt(newScore) : prev.score } : null)
      }

      setReplyMessage('')
      setSelectedFiles([])
      setUpdateStatus(false)
      toast.success('Reply sent successfully')
    } catch (error) {
      console.error('Error sending reply:', error)
      toast.error('Failed to send reply')
    } finally {
      setSendingReply(false)
    }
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
        {/* Navigation Links */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/admin">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Admin
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Main Dashboard
            </Button>
          </Link>
        </div>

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
                        <MessageSquare className="w-4 h-4 mr-1" />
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

      {/* Review Dialog with Conversation */}
      {reviewSubmission && (
        <Dialog open={!!reviewSubmission} onOpenChange={handleCloseReview}>
          <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Review: {reviewSubmission.title}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2">
                Student: {reviewSubmission.user.name} ({reviewSubmission.user.email})
                <span className="ml-2">{getStatusBadge(reviewSubmission.status)}</span>
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-hidden flex flex-col">
              {/* Submission Details (Collapsible) */}
              <details className="mb-4">
                <summary className="cursor-pointer font-semibold text-sm mb-2 hover:text-primary">
                  📋 View Submission Details & Files
                </summary>
                <div className="bg-muted p-4 rounded-lg mt-2 space-y-3">
                  {reviewSubmission?.description && (
                    <div>
                      <h4 className="font-semibold text-sm">Description:</h4>
                      <p className="text-sm text-muted-foreground">{reviewSubmission.description}</p>
                    </div>
                  )}
                  <div className="grid md:grid-cols-3 gap-3 text-sm">
                    {reviewSubmission?.propertyAddress && (
                      <div><span className="font-semibold">Address:</span> {reviewSubmission.propertyAddress}</div>
                    )}
                    {reviewSubmission?.propertyType && (
                      <div><span className="font-semibold">Type:</span> {reviewSubmission.propertyType}</div>
                    )}
                    {reviewSubmission?.dealValue && (
                      <div><span className="font-semibold">Value:</span> ${reviewSubmission.dealValue.toLocaleString()}</div>
                    )}
                  </div>
                  {reviewSubmission?.files && reviewSubmission.files.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2">Original Attachments:</h4>
                      <div className="flex flex-wrap gap-2">
                        {reviewSubmission.files.map((file) => (
                          <a
                            key={file.id}
                            href={file.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 bg-background px-2 py-1 rounded text-xs hover:bg-accent"
                          >
                            <FileText className="w-3 h-3" />
                            {file.fileName}
                            <Download className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </details>

              {/* Conversation Thread */}
              <div className="flex-1 overflow-y-auto border rounded-lg p-4 bg-muted/30 min-h-[250px] max-h-[350px]">
                {loadingReplies ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : replies.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <MessageSquare className="w-12 h-12 mb-2 opacity-50" />
                    <p>No messages yet. Start the review conversation below.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {replies.map((reply) => (
                      <div
                        key={reply.id}
                        className={`flex ${reply.isAdminReply ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            reply.isAdminReply
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-background border'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {reply.isAdminReply ? (
                              <Shield className="w-4 h-4" />
                            ) : (
                              <User className="w-4 h-4" />
                            )}
                            <span className="font-semibold text-sm">
                              {reply.user.name || reply.user.email}
                            </span>
                            <span className="text-xs opacity-70">
                              {reply.isAdminReply ? '(Instructor)' : '(Student)'}
                            </span>
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
                          {reply.files && reply.files.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {reply.files.map((file) => (
                                <a
                                  key={file.id}
                                  href={file.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${
                                    reply.isAdminReply
                                      ? 'bg-primary-foreground/20 hover:bg-primary-foreground/30'
                                      : 'bg-muted hover:bg-accent'
                                  }`}
                                >
                                  <Paperclip className="w-3 h-3" />
                                  {file.fileName}
                                </a>
                              ))}
                            </div>
                          )}
                          <div className={`text-xs mt-1 ${reply.isAdminReply ? 'opacity-70' : 'text-muted-foreground'}`}>
                            {new Date(reply.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Reply Input */}
              <div className="mt-4 space-y-3">
                {/* Status Update Option */}
                <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={updateStatus}
                      onChange={(e) => setUpdateStatus(e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm font-medium">Update Status</span>
                  </label>
                  {updateStatus && (
                    <>
                      <Select value={newStatus} onValueChange={setNewStatus}>
                        <SelectTrigger className="w-40">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                          <SelectItem value="APPROVED">Approved</SelectItem>
                          <SelectItem value="NEEDS_REVISION">Needs Revision</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Score (0-100)"
                        value={newScore}
                        onChange={(e) => setNewScore(e.target.value)}
                        className="w-32"
                      />
                    </>
                  )}
                </div>

                {/* Selected Files */}
                {selectedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-sm">
                        <Paperclip className="w-3 h-3" />
                        {file.name}
                        <button onClick={() => removeFile(index)} className="ml-1 hover:text-destructive">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Message Input */}
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    multiple
                    className="hidden"
                    accept=".pdf,.doc,.docx,.xlsx,.xls,.jpg,.jpeg,.png"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => fileInputRef.current?.click()}
                    title="Attach files"
                  >
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <Textarea
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Write your feedback or analysis report..."
                    rows={2}
                    className="flex-1 resize-none"
                  />
                  <Button
                    onClick={handleSendReply}
                    disabled={sendingReply || (!replyMessage.trim() && selectedFiles.length === 0)}
                  >
                    {sendingReply ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
