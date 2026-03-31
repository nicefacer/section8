'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Send,
  Reply,
  User as UserIcon,
  Clock,
  Plus,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'

type Comment = {
  id: string
  content: string
  createdAt: string
  user: {
    id: string
    name: string | null
    role: string
  }
  votes?: { value: number }[]
  replies?: Comment[]
}

type Discussion = {
  id: string
  title: string
  content: string
  isPinned: boolean
  createdAt: string
  user: {
    id: string
    name: string | null
    role: string
  }
  comments: Comment[]
  _count: {
    comments: number
  }
}

type Props = {
  lessonId: string
  lessonTitle: string
}

export function LessonDiscussions({ lessonId, lessonTitle }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // New discussion form
  const [showNewForm, setShowNewForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Reply state
  const [replyingTo, setReplyingTo] = useState<{ discussionId: string; commentId?: string } | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [submittingReply, setSubmittingReply] = useState(false)

  // Expanded discussions
  const [expandedDiscussions, setExpandedDiscussions] = useState<Set<string>>(new Set())

  const fetchDiscussions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/discussions?lessonId=${lessonId}`)
      if (res.ok) {
        const data = await res.json()
        setDiscussions(data.discussions || [])
      }
    } catch (error) {
      console.error('Failed to fetch discussions:', error)
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }, [lessonId])

  useEffect(() => {
    if (isOpen && !loaded) {
      fetchDiscussions()
    }
  }, [isOpen, loaded, fetchDiscussions])

  // Reset loaded state when lesson changes
  useEffect(() => {
    setLoaded(false)
    setDiscussions([])
    setIsOpen(false)
    setShowNewForm(false)
    setReplyingTo(null)
    setExpandedDiscussions(new Set())
  }, [lessonId])

  const handleCreateDiscussion = async () => {
    if (!newTitle.trim() || !newContent.trim()) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          lessonId,
        }),
      })

      if (res.ok) {
        setNewTitle('')
        setNewContent('')
        setShowNewForm(false)
        toast.success('Discussion created!')
        fetchDiscussions()
      } else {
        toast.error('Failed to create discussion')
      }
    } catch (error) {
      console.error('Failed to create discussion:', error)
      toast.error('Failed to create discussion')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReply = async (discussionId: string, parentId?: string) => {
    if (!replyContent.trim()) return

    setSubmittingReply(true)
    try {
      const res = await fetch(`/api/discussions/${discussionId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: replyContent,
          parentId: parentId || null,
        }),
      })

      if (res.ok) {
        setReplyContent('')
        setReplyingTo(null)
        toast.success('Reply added!')
        fetchDiscussions()
      } else {
        toast.error('Failed to add reply')
      }
    } catch (error) {
      console.error('Failed to add reply:', error)
      toast.error('Failed to add reply')
    } finally {
      setSubmittingReply(false)
    }
  }

  const toggleDiscussion = (id: string) => {
    setExpandedDiscussions((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (seconds < 60) return 'just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString()
  }

  const getRoleBadge = (role: string) => {
    if (role === 'INSTRUCTOR') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    if (role === 'TEACHING_ASSISTANT') return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
    return ''
  }

  const getRoleLabel = (role: string) => {
    if (role === 'INSTRUCTOR') return 'Instructor'
    if (role === 'TEACHING_ASSISTANT') return 'TA'
    return null
  }

  const renderComment = (comment: Comment, discussionId: string, isNested = false) => (
    <div key={comment.id} className={`${isNested ? 'ml-6 border-l-2 border-slate-200 dark:border-slate-700 pl-4' : ''} py-3`}>
      <div className="flex items-start gap-3">
        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
          <UserIcon className="h-3.5 w-3.5 text-slate-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{comment.user.name || 'Student'}</span>
            {getRoleLabel(comment.user.role) && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${getRoleBadge(comment.user.role)}`}>
                {getRoleLabel(comment.user.role)}
              </span>
            )}
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {getTimeAgo(comment.createdAt)}
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 whitespace-pre-wrap">{comment.content}</p>
          <button
            onClick={() => setReplyingTo({ discussionId, commentId: comment.id })}
            className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 mt-1 flex items-center gap-1"
          >
            <Reply className="h-3 w-3" /> Reply
          </button>

          {replyingTo?.discussionId === discussionId && replyingTo?.commentId === comment.id && (
            <div className="mt-2 flex gap-2">
              <Textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="text-sm min-h-[60px] flex-1"
              />
              <div className="flex flex-col gap-1">
                <Button
                  size="sm"
                  onClick={() => handleReply(discussionId, comment.id)}
                  disabled={submittingReply || !replyContent.trim()}
                >
                  {submittingReply ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { setReplyingTo(null); setReplyContent('') }}>
                  ✕
                </Button>
              </div>
            </div>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-2">
              {comment.replies.map((reply) => renderComment(reply, discussionId, true))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="w-full">
      {/* Toggle Button */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4" />
          View Discussions for this Lesson
          {discussions.length > 0 && (
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs px-2 py-0.5 rounded-full">
              {discussions.length}
            </span>
          )}
        </span>
        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </Button>

      {/* Collapsible Discussion Panel */}
      {isOpen && (
        <Card className="mt-3 border-slate-200 dark:border-slate-700">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Discussions
              </CardTitle>
              <Button
                size="sm"
                onClick={() => setShowNewForm(!showNewForm)}
                className="gap-1"
              >
                <Plus className="h-4 w-4" />
                New Discussion
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* New Discussion Form */}
            {showNewForm && (
              <Card className="bg-slate-50 dark:bg-slate-800/50 border-dashed">
                <CardContent className="pt-4 space-y-3">
                  <Input
                    placeholder="Discussion title..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                  <Textarea
                    placeholder="What would you like to discuss about this lesson?"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => { setShowNewForm(false); setNewTitle(''); setNewContent('') }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleCreateDiscussion}
                      disabled={submitting || !newTitle.trim() || !newContent.trim()}
                    >
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      Post Discussion
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Loading discussions...</span>
              </div>
            )}

            {/* Empty State */}
            {!loading && discussions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="font-medium">No discussions yet</p>
                <p className="text-sm mt-1">Be the first to start a discussion about this lesson!</p>
              </div>
            )}

            {/* Discussions List */}
            {!loading && discussions.map((discussion) => (
              <Card key={discussion.id} className="overflow-hidden">
                <button
                  onClick={() => toggleDiscussion(discussion.id)}
                  className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                          <UserIcon className="h-3 w-3 text-slate-500" />
                        </div>
                        <span className="text-sm font-medium">{discussion.user.name || 'Student'}</span>
                        {getRoleLabel(discussion.user.role) && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${getRoleBadge(discussion.user.role)}`}>
                            {getRoleLabel(discussion.user.role)}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {getTimeAgo(discussion.createdAt)}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm">{discussion.title}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                        {discussion.content}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <MessageCircle className="h-3 w-3" />
                        {discussion._count?.comments || discussion.comments?.length || 0}
                      </span>
                      {expandedDiscussions.has(discussion.id) ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Expanded Discussion Content */}
                {expandedDiscussions.has(discussion.id) && (
                  <div className="border-t px-4 pb-4">
                    {/* Full content */}
                    <div className="py-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm whitespace-pre-wrap">{discussion.content}</p>
                    </div>

                    {/* Comments */}
                    {discussion.comments && discussion.comments.length > 0 && (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {discussion.comments.map((comment) => renderComment(comment, discussion.id))}
                      </div>
                    )}

                    {/* Reply to discussion directly */}
                    {replyingTo?.discussionId === discussion.id && !replyingTo?.commentId ? (
                      <div className="mt-3 flex gap-2">
                        <Textarea
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          placeholder="Write a comment..."
                          className="text-sm min-h-[60px] flex-1"
                        />
                        <div className="flex flex-col gap-1">
                          <Button
                            size="sm"
                            onClick={() => handleReply(discussion.id)}
                            disabled={submittingReply || !replyContent.trim()}
                          >
                            {submittingReply ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => { setReplyingTo(null); setReplyContent('') }}>
                            ✕
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="mt-3 text-blue-600 dark:text-blue-400"
                        onClick={() => setReplyingTo({ discussionId: discussion.id })}
                      >
                        <Reply className="h-3 w-3 mr-1" /> Add a Comment
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
