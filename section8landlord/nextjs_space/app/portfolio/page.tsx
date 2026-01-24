'use client'

import { useState, useEffect } from 'react'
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
  Download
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

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      fetchSubmissions()
    }
  }, [status, router])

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
                      onClick={() => setViewSubmission(submission)} 
                      variant="outline" 
                      className="w-full mt-4"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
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

      {/* View Submission Dialog */}
      {viewSubmission && (
        <Dialog open={!!viewSubmission} onOpenChange={() => setViewSubmission(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <DialogTitle>{viewSubmission.title}</DialogTitle>
                {getStatusBadge(viewSubmission.status)}
              </div>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {viewSubmission.description && (
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-muted-foreground">{viewSubmission.description}</p>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                {viewSubmission.propertyAddress && (
                  <div>
                    <h4 className="font-semibold mb-1">Property Address</h4>
                    <p className="text-muted-foreground">{viewSubmission.propertyAddress}</p>
                  </div>
                )}

                {viewSubmission.propertyType && (
                  <div>
                    <h4 className="font-semibold mb-1">Property Type</h4>
                    <p className="text-muted-foreground">{viewSubmission.propertyType}</p>
                  </div>
                )}

                {viewSubmission.dealValue && (
                  <div>
                    <h4 className="font-semibold mb-1">Deal Value</h4>
                    <p className="text-muted-foreground">${viewSubmission.dealValue.toLocaleString()}</p>
                  </div>
                )}

                {viewSubmission.score !== null && viewSubmission.score !== undefined && (
                  <div>
                    <h4 className="font-semibold mb-1">Score</h4>
                    <p className="text-green-600 font-bold text-xl">{viewSubmission.score}/100</p>
                  </div>
                )}
              </div>

              {viewSubmission.feedback && (
                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Instructor Feedback
                  </h4>
                  <p className="text-muted-foreground">{viewSubmission.feedback}</p>
                  {viewSubmission.reviewedAt && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Reviewed on {new Date(viewSubmission.reviewedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}

              {viewSubmission.files.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Attachments ({viewSubmission.files.length})</h4>
                  <div className="space-y-2">
                    {viewSubmission.files.map((file) => (
                      <div key={file.id} className="flex items-center justify-between bg-muted p-3 rounded">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{file.fileName}</p>
                            {file.description && (
                              <p className="text-xs text-muted-foreground">{file.description}</p>
                            )}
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

              <div className="text-xs text-muted-foreground pt-4 border-t">
                <div className="flex justify-between">
                  <span>Created: {new Date(viewSubmission.createdAt).toLocaleString()}</span>
                  {viewSubmission.submittedAt && (
                    <span>Submitted: {new Date(viewSubmission.submittedAt).toLocaleString()}</span>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
