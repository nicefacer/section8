'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from '@/components/ui/dialog'
import { 
  FolderOpen, 
  Upload, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Eye,
  Plus,
  X,
  Download,
  MessageSquare,
  Send,
  Paperclip,
  User,
  Shield
} from 'lucide-react'
import { NavHeader } from '@/components/nav-header'
import { toast } from 'sonner'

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
  files: PortfolioFile[]
}

export default function PortfolioPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [submissions, setSubmissions] = useState<PortfolioSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewDialog, setShowNewDialog] = useState(false)
  const [viewSubmission, setViewSubmission] = useState<PortfolioSubmission | null>(null)
  const [uploading, setUploading] = useState(false)

  // New submission form
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyAddress: '',
    propertyType: '',
    dealValue: ''
  })
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])

  // Conversation state
  const [replies, setReplies] = useState<Reply[]>([])
  const [loadingReplies, setLoadingReplies] = useState(false)
  const [replyMessage, setReplyMessage] = useState('')
  const [replyFiles, setReplyFiles] = useState<File[]>([])
  const [sendingReply, setSendingReply] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const replyFileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      fetchSubmissions()
    }
  }, [status, router])

  useEffect(() => {
    if (viewSubmission) {
      fetchReplies(viewSubmission.id)
    }
  }, [viewSubmission])

  useEffect(() => {
    scrollToBottom()
  }, [replies])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchSubmissions = async () => {
    try {
      const response = await fetch('/api/portfolio')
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setSelectedFiles([...selectedFiles, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index))
  }

  const handleSubmit = async (isDraft: boolean) => {
    if (!formData.title.trim()) {
      alert('Please enter a title')
      return
    }

    setUploading(true)
    try {
      // Create submission
      const submissionData = {
        ...formData,
        dealValue: formData.dealValue ? parseFloat(formData.dealValue) : null,
        status: isDraft ? 'DRAFT' : 'SUBMITTED'
      }

      const response = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData)
      })

      if (!response.ok) throw new Error('Failed to create submission')

      const submission = await response.json()

      // Upload files if any
      if (selectedFiles.length > 0) {
        for (const file of selectedFiles) {
          const formData = new FormData()
          formData.append('file', file)
          formData.append('submissionId', submission.id)

          await fetch('/api/portfolio/upload', {
            method: 'POST',
            body: formData
          })
        }
      }

      // Reset form
      setFormData({
        title: '',
        description: '',
        propertyAddress: '',
        propertyType: '',
        dealValue: ''
      })
      setSelectedFiles([])
      setShowNewDialog(false)
      fetchSubmissions()
    } catch (error) {
      console.error('Error submitting:', error)
      alert('Failed to submit portfolio. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleReplyFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setReplyFiles(prev => [...prev, ...newFiles])
    }
  }

  const removeReplyFile = (index: number) => {
    setReplyFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSendReply = async () => {
    if (!viewSubmission || (!replyMessage.trim() && replyFiles.length === 0)) {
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
          submissionId: viewSubmission.id,
          message: replyMessage.trim() || 'Attached revised documents.',
        }),
      })

      if (!replyResponse.ok) {
        throw new Error('Failed to send reply')
      }

      const reply = await replyResponse.json()

      // Upload files if any
      for (const file of replyFiles) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('replyId', reply.id)

        await fetch('/api/portfolio/replies/upload', {
          method: 'POST',
          body: formData,
        })
      }

      // Refresh replies
      await fetchReplies(viewSubmission.id)
      
      // Refresh submissions to update status
      await fetchSubmissions()

      setReplyMessage('')
      setReplyFiles([])
      toast.success('Reply sent successfully')
    } catch (error) {
      console.error('Error sending reply:', error)
      toast.error('Failed to send reply')
    } finally {
      setSendingReply(false)
    }
  }

  const handleViewSubmission = (submission: PortfolioSubmission) => {
    setViewSubmission(submission)
    setReplyMessage('')
    setReplyFiles([])
  }

  const handleCloseView = () => {
    setViewSubmission(null)
    setReplies([])
    setReplyMessage('')
    setReplyFiles([])
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; icon: any; label: string }> = {
      DRAFT: { variant: 'secondary', icon: FileText, label: 'Draft' },
      SUBMITTED: { variant: 'default', icon: Clock, label: 'Under Review' },
      UNDER_REVIEW: { variant: 'default', icon: Clock, label: 'Under Review' },
      APPROVED: { variant: 'default', icon: CheckCircle, label: 'Approved' },
      NEEDS_REVISION: { variant: 'destructive', icon: AlertCircle, label: 'Needs Revision' }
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
          <h1 className="text-4xl font-bold mb-2">My Portfolio</h1>
          <p className="text-muted-foreground">
            Submit your Section 8 deals and property analyses for review. Approved submissions contribute to your final certification.
          </p>
        </div>

        {/* New Submission Button */}
        <div className="mb-6">
          <Button onClick={() => setShowNewDialog(true)} size="lg">
            <Plus className="w-5 h-5 mr-2" />
            New Submission
          </Button>
        </div>

        {/* Submissions Grid */}
        {submissions.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <FolderOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Submissions Yet</h3>
              <p className="text-muted-foreground mb-4">
                Start building your portfolio by submitting your first deal analysis or property submission.
              </p>
              <Button onClick={() => setShowNewDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Submission
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {submissions.map((submission) => (
              <Card key={submission.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg">{submission.title}</CardTitle>
                    {getStatusBadge(submission.status)}
                  </div>
                  {submission.propertyAddress && (
                    <CardDescription>{submission.propertyAddress}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {submission.dealValue && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Deal Value:</span>
                        <span className="font-semibold">${submission.dealValue.toLocaleString()}</span>
                      </div>
                    )}
                    
                    {submission.propertyType && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Property Type:</span>
                        <span>{submission.propertyType}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Files:</span>
                      <span>{submission.files.length} attached</span>
                    </div>

                    {submission.score !== null && submission.score !== undefined && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Score:</span>
                        <span className="font-bold text-green-600">{submission.score}/100</span>
                      </div>
                    )}

                    {submission.feedback && (
                      <div className="bg-muted p-3 rounded-md text-sm">
                        <div className="font-semibold mb-1">Feedback:</div>
                        <div className="text-muted-foreground line-clamp-3">{submission.feedback}</div>
                      </div>
                    )}

                    <Button 
                      onClick={() => handleViewSubmission(submission)} 
                      variant="outline" 
                      className="w-full mt-4"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      View & Respond
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* New Submission Dialog */}
      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Portfolio Submission</DialogTitle>
            <DialogDescription>
              Submit a deal analysis or property for review by instructors
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., 123 Main St - Section 8 Deal Analysis"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your deal, analysis, or submission..."
                rows={4}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="propertyAddress">Property Address</Label>
                <Input
                  id="propertyAddress"
                  value={formData.propertyAddress}
                  onChange={(e) => setFormData({ ...formData, propertyAddress: e.target.value })}
                  placeholder="123 Main St, City, State"
                />
              </div>

              <div>
                <Label htmlFor="propertyType">Property Type</Label>
                <Input
                  id="propertyType"
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  placeholder="Single Family, Multi-Unit, etc."
                />
              </div>
            </div>

            <div>
              <Label htmlFor="dealValue">Deal Value ($)</Label>
              <Input
                id="dealValue"
                type="number"
                value={formData.dealValue}
                onChange={(e) => setFormData({ ...formData, dealValue: e.target.value })}
                placeholder="150000"
              />
            </div>

            <div>
              <Label>Attachments</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <Input
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.doc,.docx,.xlsx,.xls,.jpg,.jpeg,.png"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload files or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PDF, DOC, XLSX, Images (Max 10MB each)
                  </p>
                </label>
              </div>

              {selectedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                      <span className="text-sm truncate">{file.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => handleSubmit(true)} disabled={uploading}>
              Save as Draft
            </Button>
            <Button onClick={() => handleSubmit(false)} disabled={uploading}>
              {uploading ? 'Submitting...' : 'Submit for Review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Submission Dialog with Conversation */}
      {viewSubmission && (
        <Dialog open={!!viewSubmission} onOpenChange={handleCloseView}>
          <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <div className="flex items-center justify-between gap-4">
                <DialogTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  {viewSubmission.title}
                </DialogTitle>
                {getStatusBadge(viewSubmission.status)}
              </div>
              {viewSubmission.score !== null && viewSubmission.score !== undefined && (
                <div className="text-sm">
                  Score: <span className="font-bold text-green-600">{viewSubmission.score}/100</span>
                </div>
              )}
            </DialogHeader>

            <div className="flex-1 overflow-hidden flex flex-col">
              {/* Submission Details (Collapsible) */}
              <details className="mb-4">
                <summary className="cursor-pointer font-semibold text-sm mb-2 hover:text-primary">
                  📋 View Submission Details & Files
                </summary>
                <div className="bg-muted p-4 rounded-lg mt-2 space-y-3">
                  {viewSubmission.description && (
                    <div>
                      <h4 className="font-semibold text-sm">Description:</h4>
                      <p className="text-sm text-muted-foreground">{viewSubmission.description}</p>
                    </div>
                  )}
                  <div className="grid md:grid-cols-3 gap-3 text-sm">
                    {viewSubmission.propertyAddress && (
                      <div><span className="font-semibold">Address:</span> {viewSubmission.propertyAddress}</div>
                    )}
                    {viewSubmission.propertyType && (
                      <div><span className="font-semibold">Type:</span> {viewSubmission.propertyType}</div>
                    )}
                    {viewSubmission.dealValue && (
                      <div><span className="font-semibold">Value:</span> ${viewSubmission.dealValue.toLocaleString()}</div>
                    )}
                  </div>
                  {viewSubmission.files && viewSubmission.files.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2">Original Attachments:</h4>
                      <div className="flex flex-wrap gap-2">
                        {viewSubmission.files.map((file) => (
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
                    <p>No messages yet.</p>
                    {viewSubmission.status === 'NEEDS_REVISION' && (
                      <p className="text-sm mt-2">Reply below to submit your revisions.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {replies.map((reply) => (
                      <div
                        key={reply.id}
                        className={`flex ${reply.isAdminReply ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            reply.isAdminReply
                              ? 'bg-background border'
                              : 'bg-primary text-primary-foreground'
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
                              {reply.isAdminReply ? '(Instructor)' : '(You)'}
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
                                      ? 'bg-muted hover:bg-accent'
                                      : 'bg-primary-foreground/20 hover:bg-primary-foreground/30'
                                  }`}
                                >
                                  <Paperclip className="w-3 h-3" />
                                  {file.fileName}
                                </a>
                              ))}
                            </div>
                          )}
                          <div className={`text-xs mt-1 ${reply.isAdminReply ? 'text-muted-foreground' : 'opacity-70'}`}>
                            {new Date(reply.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Reply Input - Show for submitted submissions */}
              {viewSubmission.status !== 'DRAFT' && viewSubmission.status !== 'APPROVED' && (
                <div className="mt-4 space-y-3">
                  {viewSubmission.status === 'NEEDS_REVISION' && (
                    <div className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 p-3 rounded-lg text-sm">
                      <AlertCircle className="w-4 h-4 inline mr-2" />
                      Your submission needs revision. Reply below to resubmit with updated documents.
                    </div>
                  )}

                  {/* Selected Files */}
                  {replyFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {replyFiles.map((file, index) => (
                        <div key={index} className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-sm">
                          <Paperclip className="w-3 h-3" />
                          {file.name}
                          <button onClick={() => removeReplyFile(index)} className="ml-1 hover:text-destructive">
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
                      ref={replyFileInputRef}
                      onChange={handleReplyFileSelect}
                      multiple
                      className="hidden"
                      accept=".pdf,.doc,.docx,.xlsx,.xls,.jpg,.jpeg,.png"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => replyFileInputRef.current?.click()}
                      title="Attach revised documents"
                    >
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <Textarea
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder={viewSubmission.status === 'NEEDS_REVISION' 
                        ? "Describe your revisions or attach updated documents..." 
                        : "Ask a question or add additional information..."}
                      rows={2}
                      className="flex-1 resize-none"
                    />
                    <Button
                      onClick={handleSendReply}
                      disabled={sendingReply || (!replyMessage.trim() && replyFiles.length === 0)}
                    >
                      {sendingReply ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {viewSubmission.status === 'APPROVED' && (
                <div className="mt-4 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 p-4 rounded-lg text-center">
                  <CheckCircle className="w-6 h-6 inline mr-2" />
                  This submission has been approved! Great work!
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
