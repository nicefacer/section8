'use client'

import { useState } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { MessageCircle, Plus, Pin, User as UserIcon, Clock, Trash2, ArrowLeft, EyeOff, Eye } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'

type Discussion = {
  id: string
  title: string
  content: string
  isPinned: boolean
  isHidden?: boolean
  createdAt: Date
  user: {
    id: string
    name: string | null
    role: string
  }
  lesson: {
    title: string
  } | null
  _count: {
    comments: number
  }
}

type Props = {
  discussions: Discussion[]
  lessonId?: string
  userRole?: string
}

export function DiscussionsClient({ discussions, lessonId, userRole }: Props) {
  const router = useRouter()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isAdmin =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  const handleCreateDiscussion = async () => {
    if (!title.trim() || !content.trim()) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          lessonId: lessonId || null,
        }),
      })

      if (response.ok) {
        setTitle('')
        setContent('')
        setIsDialogOpen(false)
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to create discussion:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteDiscussion = async (e: React.MouseEvent, discussionId: string) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this discussion?')) return
    
    try {
      const response = await fetch(`/api/discussions/${discussionId}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast.success('Discussion deleted')
        router.refresh()
      } else {
        toast.error('Failed to delete discussion')
      }
    } catch (error) {
      console.error('Failed to delete discussion:', error)
      toast.error('Failed to delete discussion')
    }
  }

  const handleToggleHidden = async (
    e: React.MouseEvent,
    discussionId: string,
    currentlyHidden: boolean
  ) => {
    e.stopPropagation()
    try {
      const response = await fetch(`/api/discussions/${discussionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: !currentlyHidden }),
      })

      if (response.ok) {
        toast.success(currentlyHidden ? 'Discussion unhidden' : 'Discussion hidden')
        router.refresh()
      } else {
        toast.error('Failed to update discussion')
      }
    } catch (error) {
      console.error('Failed to update discussion:', error)
      toast.error('Failed to update discussion')
    }
  }

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Discussions</h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Ask questions and connect with other students
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                New Discussion
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Start a New Discussion</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Title</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter discussion title"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Content</label>
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Describe your question or topic"
                    rows={5}
                  />
                </div>
                <Button
                  onClick={handleCreateDiscussion}
                  disabled={submitting || !title.trim() || !content.trim()}
                  className="w-full"
                >
                  {submitting ? 'Creating...' : 'Create Discussion'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {discussions.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center space-y-4">
              <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold mb-2">No Discussions Yet</h3>
                <p className="text-muted-foreground">
                  Be the first to start a discussion!
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {discussions.map((discussion) => (
              <Card
                key={discussion.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => router.push(`/discussions/${discussion.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {discussion.isPinned && (
                          <Pin className="h-4 w-4 text-blue-600" />
                        )}
                        <CardTitle className="text-lg">{discussion.title}</CardTitle>
                      </div>
                      {discussion.lesson && (
                        <p className="text-xs text-muted-foreground mb-2">
                          {discussion.lesson.title}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {discussion.content}
                      </p>
                    </div>
                    {isAdmin && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => handleToggleHidden(e, discussion.id, !!discussion.isHidden)}
                          className="hover:bg-muted"
                        >
                          {discussion.isHidden ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => handleDeleteDiscussion(e, discussion.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <UserIcon className="h-4 w-4" />
                      <span>{discussion.user.name || 'Anonymous'}</span>
                      <span className="text-xs capitalize">
                        ({discussion.user.role.toLowerCase().replace('_', ' ')})
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="h-4 w-4" />
                      <span>{discussion._count.comments} replies</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
                    </div>
                    {discussion.isHidden && isAdmin && (
                      <span className="text-xs font-semibold text-amber-600">Hidden</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
