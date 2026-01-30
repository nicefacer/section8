'use client'

import { useState, useEffect } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  MessageSquare,
  Search,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Pin,
  PinOff,
  Eye,
  EyeOff,
  Trash2,
  MoreVertical,
  ArrowLeft,
  LayoutDashboard,
  Send,
  Filter,
  TrendingUp,
  Clock,
  Star,
  MessageCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface Comment {
  id: string
  content: string
  createdAt: string
  user: { id: string; name: string; role: string }
  votes?: { value: number }[]
}

interface Discussion {
  id: string
  title: string
  content: string
  isPinned: boolean
  isHidden: boolean
  upvotes: number
  downvotes: number
  viewCount: number
  createdAt: string
  user: { id: string; name: string; email: string; role: string }
  lesson?: { id: string; title: string }
  comments: Comment[]
  _count: { comments: number; likes: number; votes: number }
  votes?: { value: number }[]
  likes?: { id: string }[]
}

type SortOption = 'new' | 'trending' | 'popular'

export default function AdminDiscussionsPage() {
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('new')
  const [expandedDiscussion, setExpandedDiscussion] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [sendingReply, setSendingReply] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchDiscussions()
  }, [sortBy])

  const fetchDiscussions = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/discussions?sort=${sortBy}`)
      const data = await res.json()
      if (data.discussions) {
        setDiscussions(data.discussions)
      }
    } catch (error) {
      console.error('Error fetching discussions:', error)
      toast.error('Failed to load discussions')
    } finally {
      setLoading(false)
    }
  }

  const handleTogglePin = async (discussionId: string, currentlyPinned: boolean) => {
    setActionLoading(discussionId)
    try {
      const res = await fetch(`/api/discussions/${discussionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPinned: !currentlyPinned }),
      })
      
      if (res.ok) {
        toast.success(currentlyPinned ? 'Discussion unpinned' : 'Discussion pinned')
        fetchDiscussions()
      } else {
        toast.error('Failed to update discussion')
      }
    } catch (error) {
      toast.error('Failed to update discussion')
    } finally {
      setActionLoading(null)
    }
  }

  const handleToggleVisibility = async (discussionId: string, currentlyHidden: boolean) => {
    setActionLoading(discussionId)
    try {
      const res = await fetch(`/api/discussions/${discussionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: !currentlyHidden }),
      })
      
      if (res.ok) {
        toast.success(currentlyHidden ? 'Discussion visible' : 'Discussion hidden')
        fetchDiscussions()
      } else {
        toast.error('Failed to update discussion')
      }
    } catch (error) {
      toast.error('Failed to update discussion')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (discussionId: string) => {
    if (!confirm('Are you sure you want to delete this discussion? This action cannot be undone.')) return
    
    setActionLoading(discussionId)
    try {
      const res = await fetch(`/api/discussions/${discussionId}`, {
        method: 'DELETE',
      })
      
      if (res.ok) {
        toast.success('Discussion deleted')
        fetchDiscussions()
      } else {
        toast.error('Failed to delete discussion')
      }
    } catch (error) {
      toast.error('Failed to delete discussion')
    } finally {
      setActionLoading(null)
    }
  }

  const handleVote = async (discussionId: string, value: number) => {
    try {
      const res = await fetch(`/api/discussions/${discussionId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value }),
      })
      
      if (res.ok) {
        fetchDiscussions()
      }
    } catch (error) {
      console.error('Vote error:', error)
    }
  }

  const handleReply = async (discussionId: string) => {
    if (!replyContent.trim()) return
    
    setSendingReply(true)
    try {
      const res = await fetch(`/api/discussions/${discussionId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent }),
      })
      
      if (res.ok) {
        toast.success('Reply posted')
        setReplyContent('')
        fetchDiscussions()
      } else {
        toast.error('Failed to post reply')
      }
    } catch (error) {
      toast.error('Failed to post reply')
    } finally {
      setSendingReply(false)
    }
  }

  const filteredDiscussions = discussions.filter(d => 
    searchQuery === '' || 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const stats = {
    total: discussions.length,
    pinned: discussions.filter(d => d.isPinned).length,
    hidden: discussions.filter(d => d.isHidden).length,
    totalComments: discussions.reduce((acc, d) => acc + d._count.comments, 0),
    totalVotes: discussions.reduce((acc, d) => acc + d.upvotes + d.downvotes, 0),
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60))
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60))
        return `${minutes}m ago`
      }
      return `${hours}h ago`
    } else if (days < 7) {
      return `${days}d ago`
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Navigation */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <Link href="/admin">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Admin
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Main Dashboard
            </Button>
          </Link>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
            <MessageSquare className="h-6 w-6 sm:h-8 sm:w-8 text-purple-500" />
            Discussion Forum
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Moderate discussions, pin important threads, and engage with students
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 sm:gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Total Threads</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-yellow-600">{stats.pinned}</div>
              <p className="text-xs text-muted-foreground">Pinned</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-gray-600">{stats.hidden}</div>
              <p className="text-xs text-muted-foreground">Hidden</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-blue-600">{stats.totalComments}</div>
              <p className="text-xs text-muted-foreground">Comments</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-green-600">{stats.totalVotes}</div>
              <p className="text-xs text-muted-foreground">Votes</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 sm:items-center sm:justify-between">
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search discussions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-full sm:w-[250px]"
                  />
                </div>
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">
                      <span className="flex items-center gap-2">
                        <Clock className="h-4 w-4" /> Newest
                      </span>
                    </SelectItem>
                    <SelectItem value="trending">
                      <span className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" /> Trending
                      </span>
                    </SelectItem>
                    <SelectItem value="popular">
                      <span className="flex items-center gap-2">
                        <Star className="h-4 w-4" /> Popular
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" onClick={fetchDiscussions} disabled={loading} className="w-full sm:w-auto">
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Discussions List */}
        <Card>
          <CardHeader>
            <CardTitle>Discussions ({filteredDiscussions.length})</CardTitle>
            <CardDescription>Click to expand and view comments</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredDiscussions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No discussions found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDiscussions.map((discussion) => {
                  const isExpanded = expandedDiscussion === discussion.id
                  const userVote = discussion.votes?.[0]?.value || 0
                  
                  return (
                    <div 
                      key={discussion.id} 
                      className={`border rounded-lg overflow-hidden ${
                        discussion.isHidden ? 'opacity-60 border-dashed' : ''
                      } ${discussion.isPinned ? 'border-yellow-500 border-2' : ''}`}
                    >
                      {/* Discussion Header */}
                      <div className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Vote Buttons */}
                          <div className="flex flex-col items-center gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={`h-8 w-8 ${userVote === 1 ? 'text-green-500' : ''}`}
                              onClick={() => handleVote(discussion.id, userVote === 1 ? 0 : 1)}
                            >
                              <ThumbsUp className="h-4 w-4" />
                            </Button>
                            <span className="text-sm font-medium">
                              {discussion.upvotes - discussion.downvotes}
                            </span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={`h-8 w-8 ${userVote === -1 ? 'text-red-500' : ''}`}
                              onClick={() => handleVote(discussion.id, userVote === -1 ? 0 : -1)}
                            >
                              <ThumbsDown className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              {discussion.isPinned && (
                                <Badge className="bg-yellow-500 text-white text-xs">
                                  <Pin className="h-3 w-3 mr-1" /> Pinned
                                </Badge>
                              )}
                              {discussion.isHidden && (
                                <Badge variant="secondary" className="text-xs">
                                  <EyeOff className="h-3 w-3 mr-1" /> Hidden
                                </Badge>
                              )}
                              {discussion.lesson && (
                                <Badge variant="outline" className="text-xs">
                                  {discussion.lesson.title}
                                </Badge>
                              )}
                            </div>
                            
                            <h4 
                              className="font-semibold cursor-pointer hover:text-primary"
                              onClick={() => setExpandedDiscussion(isExpanded ? null : discussion.id)}
                            >
                              {discussion.title}
                            </h4>
                            
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {discussion.content}
                            </p>
                            
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback className="text-xs">{getInitials(discussion.user.name)}</AvatarFallback>
                                </Avatar>
                                <span>{discussion.user.name}</span>
                                {discussion.user.role !== 'STUDENT' && (
                                  <Badge variant="outline" className="text-xs">{discussion.user.role}</Badge>
                                )}
                              </div>
                              <span>•</span>
                              <span>{formatDate(discussion.createdAt)}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <MessageCircle className="h-3 w-3" />
                                {discussion._count.comments}
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {discussion.viewCount}
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setExpandedDiscussion(isExpanded ? null : discussion.id)}
                            >
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" disabled={actionLoading === discussion.id}>
                                  {actionLoading === discussion.id ? (
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <MoreVertical className="h-4 w-4" />
                                  )}
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleTogglePin(discussion.id, discussion.isPinned)}>
                                  {discussion.isPinned ? (
                                    <><PinOff className="h-4 w-4 mr-2" /> Unpin</>
                                  ) : (
                                    <><Pin className="h-4 w-4 mr-2" /> Pin</>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleToggleVisibility(discussion.id, discussion.isHidden)}>
                                  {discussion.isHidden ? (
                                    <><Eye className="h-4 w-4 mr-2" /> Show</>
                                  ) : (
                                    <><EyeOff className="h-4 w-4 mr-2" /> Hide</>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDelete(discussion.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Content - Comments */}
                      {isExpanded && (
                        <div className="border-t bg-muted/30 p-4 space-y-4">
                          {/* Full Content */}
                          <div className="p-3 bg-background rounded-lg">
                            <p className="text-sm whitespace-pre-wrap">{discussion.content}</p>
                          </div>

                          {/* Comments */}
                          {discussion.comments.length > 0 && (
                            <div className="space-y-3">
                              <h5 className="font-medium text-sm">Comments ({discussion.comments.length})</h5>
                              {discussion.comments.map((comment) => (
                                <div key={comment.id} className="flex gap-3 p-3 bg-background rounded-lg">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs">{getInitials(comment.user.name)}</AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-sm font-medium">{comment.user.name}</span>
                                      {comment.user.role !== 'STUDENT' && (
                                        <Badge variant="outline" className="text-xs">{comment.user.role}</Badge>
                                      )}
                                      <span className="text-xs text-muted-foreground">
                                        {formatDate(comment.createdAt)}
                                      </span>
                                    </div>
                                    <p className="text-sm">{comment.content}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Reply Form */}
                          <div className="flex gap-2">
                            <Textarea
                              placeholder="Write a reply..."
                              value={expandedDiscussion === discussion.id ? replyContent : ''}
                              onChange={(e) => setReplyContent(e.target.value)}
                              rows={2}
                              className="flex-1"
                            />
                            <Button 
                              onClick={() => handleReply(discussion.id)}
                              disabled={sendingReply || !replyContent.trim()}
                            >
                              {sendingReply ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                              ) : (
                                <Send className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
