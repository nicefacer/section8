'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  MessageCircle,
  Pin,
  User as UserIcon,
  Clock,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Reply,
  Eye,
  EyeOff,
} from 'lucide-react'
import { toast } from 'sonner'

type Comment = {
  id: string
  content: string
  createdAt: Date
  user: {
    id: string
    name: string | null
    role: string
  }
  votes: { value: number }[]
  replies?: Comment[]
}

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
    email: string | null
    role: string
  }
  lesson: {
    id: string
    title: string
  } | null
  comments: Comment[]
}

type Props = {
  discussion: Discussion
  userRole: string
  userId: string
  isAdmin: boolean
}

export function DiscussionDetailClient({ discussion, userRole, userId, isAdmin }: Props) {
  const router = useRouter()
  const [replyContent, setReplyContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyToCommentContent, setReplyToCommentContent] = useState('')

  const handleSubmitComment = async () => {
    if (!replyContent.trim()) return

    setSubmitting(true)
    try {
      const response = await fetch(`/api/discussions/${discussion.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent }),
      })

      if (response.ok) {
        toast.success('Comment added!')
        setReplyContent('')
        router.refresh()
      } else {
        toast.error('Failed to add comment')
      }
    } catch (error) {
      console.error('Failed to add comment:', error)
      toast.error('Failed to add comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReplyToComment = async (commentId: string) => {
    if (!replyToCommentContent.trim()) return

    setSubmitting(true)
    try {
      const response = await fetch(`/api/discussions/${discussion.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: replyToCommentContent,
          parentId: commentId,
        }),
      })

      if (response.ok) {
        toast.success('Reply added!')
        setReplyToCommentContent('')
        setReplyingTo(null)
        router.refresh()
      } else {
        toast.error('Failed to add reply')
      }
    } catch (error) {
      console.error('Failed to add reply:', error)
      toast.error('Failed to add reply')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return

    try {
      const response = await fetch(
        `/api/discussions/${discussion.id}/comments/${commentId}`,
        { method: 'DELETE' }
      )

      if (response.ok) {
        toast.success('Comment deleted')
        router.refresh()
      } else {
        toast.error('Failed to delete comment')
      }
    } catch (error) {
      console.error('Failed to delete comment:', error)
      toast.error('Failed to delete comment')
    }
  }

  const handleVote = async (commentId: string, value: number) => {
    try {
      const response = await fetch(
        `/api/discussions/${discussion.id}/comments/${commentId}/vote`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value }),
        }
      )

      if (response.ok) {
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to vote:', error)
    }
  }

  const handleToggleHidden = async () => {
    try {
      const response = await fetch(`/api/discussions/${discussion.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: !discussion.isHidden }),
      })

      if (response.ok) {
        toast.success(discussion.isHidden ? 'Discussion unhidden' : 'Discussion hidden')
        router.refresh()
      } else {
        toast.error('Failed to update discussion')
      }
    } catch (error) {
      console.error('Failed to update discussion:', error)
      toast.error('Failed to update discussion')
    }
  }

  const handleDeleteDiscussion = async () => {
    if (!confirm('Are you sure you want to delete this discussion and all its comments?')) return

    try {
      const response = await fetch(`/api/discussions/${discussion.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Discussion deleted')
        router.push('/discussions')
      } else {
        toast.error('Failed to delete discussion')
      }
    } catch (error) {
      console.error('Failed to delete discussion:', error)
      toast.error('Failed to delete discussion')
    }
  }

  const getVoteCount = (votes: { value: number }[]) => {
    return votes.reduce((sum, vote) => sum + vote.value, 0)
  }

  const renderComment = (comment: Comment, isReply = false) => (
    <div
      key={comment.id}
      className={`${isReply ? 'ml-8 border-l-2 pl-4' : ''} py-4 ${!isReply ? 'border-b' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <UserIcon className="h-4 w-4" />
            <span className="font-medium">{comment.user.name || 'Anonymous'}</span>
            <Badge variant="outline" className="text-xs">
              {comment.user.role.toLowerCase().replace('_', ' ')}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(comment.createdAt).toLocaleString()}
            </span>
          </div>
          <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
                onClick={() => handleVote(comment.id, 1)}
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <span className="text-xs">{getVoteCount(comment.votes)}</span>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
                onClick={() => handleVote(comment.id, -1)}
              >
                <ThumbsDown className="h-3 w-3" />
              </Button>
            </div>
            {!isReply && (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-xs"
                onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
              >
                <Reply className="h-3 w-3 mr-1" />
                Reply
              </Button>
            )}
            {(isAdmin || comment.user.id === userId) && (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-xs text-red-600"
                onClick={() => handleDeleteComment(comment.id)}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Reply form */}
      {replyingTo === comment.id && (
        <div className="mt-4 ml-4 space-y-2">
          <Textarea
            value={replyToCommentContent}
            onChange={(e) => setReplyToCommentContent(e.target.value)}
            placeholder="Write your reply..."
            rows={2}
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => handleReplyToComment(comment.id)}
              disabled={submitting || !replyToCommentContent.trim()}
            >
              {submitting ? 'Posting...' : 'Post Reply'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setReplyingTo(null)
                setReplyToCommentContent('')
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-2">
          {comment.replies.map((reply) => renderComment(reply, true))}
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <Link
          href="/discussions"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Discussions
        </Link>

        {/* Discussion Header */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {discussion.isPinned && <Pin className="h-4 w-4 text-blue-600" />}
                  {discussion.isHidden && isAdmin && (
                    <Badge variant="outline" className="text-amber-600">
                      Hidden
                    </Badge>
                  )}
                  <CardTitle className="text-2xl">{discussion.title}</CardTitle>
                </div>
                {discussion.lesson && (
                  <p className="text-sm text-muted-foreground mb-2">
                    Related to: {discussion.lesson.title}
                  </p>
                )}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <UserIcon className="h-4 w-4" />
                    <span>{discussion.user.name || 'Anonymous'}</span>
                    <Badge variant="outline" className="text-xs">
                      {discussion.user.role.toLowerCase().replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{new Date(discussion.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={handleToggleHidden}>
                    {discussion.isHidden ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={handleDeleteDiscussion}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{discussion.content}</p>
          </CardContent>
        </Card>

        {/* Comments Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Replies ({discussion.comments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Add comment form */}
            <div className="mb-6 space-y-2">
              <Textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Add your reply to this discussion..."
                rows={3}
              />
              <Button
                onClick={handleSubmitComment}
                disabled={submitting || !replyContent.trim()}
              >
                {submitting ? 'Posting...' : 'Post Reply'}
              </Button>
            </div>

            {/* Comments list */}
            {discussion.comments.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No replies yet. Be the first to comment!
              </p>
            ) : (
              <div className="divide-y">
                {discussion.comments.map((comment) => renderComment(comment))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
