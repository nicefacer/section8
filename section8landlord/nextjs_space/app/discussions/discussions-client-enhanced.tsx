'use client'

import { useState, useEffect } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  MessageCircle, 
  Plus, 
  Pin, 
  User as UserIcon, 
  Clock, 
  Trash2, 
  ArrowLeft, 
  EyeOff, 
  Eye,
  ThumbsUp,
  ThumbsDown,
  Heart,
  TrendingUp,
  Flame,
  Users,
  MessageSquare
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'

type Discussion = {
  id: string
  title: string
  content: string
  isPinned: boolean
  isHidden?: boolean
  viewCount: number
  upvotes: number
  downvotes: number
  createdAt: Date
  user: {
    id: string
    name: string | null
    role: string
  }
  lesson: {
    id: string
    title: string
  } | null
  _count: {
    comments: number
    likes: number
  }
  votes?: { value: number }[]
  likes?: { id: string }[]
}

type Props = {
  discussions: Discussion[]
  lessonId?: string
  userRole?: string
}

export function DiscussionsClientEnhanced({ discussions: initialDiscussions, lessonId, userRole }: Props) {
  const router = useRouter()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [discussions, setDiscussions] = useState(initialDiscussions)
  const [sortBy, setSortBy] = useState<'new' | 'trending' | 'popular'>('new')
  const [onlineUsers, setOnlineUsers] = useState(0)
  
  const isAdmin =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  useEffect(() => {
    // Simulate online users (in production, use WebSocket or real-time DB)
    const randomUsers = Math.floor(Math.random() * 20) + 5
    setOnlineUsers(randomUsers)
    
    const interval = setInterval(() => {
      const variance = Math.floor(Math.random() * 3) - 1
      setOnlineUsers(prev => Math.max(1, prev + variance))
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Fetch discussions when sort changes
    const fetchDiscussions = async () => {
      const response = await fetch(`/api/discussions?sort=${sortBy}${lessonId ? `&lessonId=${lessonId}` : ''}`)
      if (response.ok) {
        const data = await response.json()
        setDiscussions(data.discussions)
      }
    }
    fetchDiscussions()
  }, [sortBy, lessonId])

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
        toast.success('Discussion created')
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to create discussion:', error)
      toast.error('Failed to create discussion')
    } finally {
      setSubmitting(false)
    }
  }

  const handleVote = async (discussionId: string, value: number) => {
    try {
      const response = await fetch(`/api/discussions/${discussionId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value }),
      })

      if (response.ok) {
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to vote:', error)
      toast.error('Failed to vote')
    }
  }

  const handleLike = async (discussionId: string) => {
    try {
      const response = await fetch(`/api/discussions/${discussionId}/like`, {
        method: 'POST',
      })

      if (response.ok) {
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to like:', error)
      toast.error('Failed to like')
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

  const getTrendingScore = (discussion: Discussion) => {
    const ageHours = (Date.now() - new Date(discussion.createdAt).getTime()) / (1000 * 60 * 60)
    const engagement = discussion.upvotes * 2 + discussion._count.comments * 3 + discussion._count.likes
    return engagement / Math.pow(ageHours + 2, 1.5)
  }

  const sortedDiscussions = [...discussions].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1
    
    if (sortBy === 'trending') {
      return getTrendingScore(b) - getTrendingScore(a)
    } else if (sortBy === 'popular') {
      return (b.upvotes + b._count.likes) - (a.upvotes + a._count.likes)
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const getUserVote = (discussion: Discussion) => {
    return discussion.votes?.[0]?.value || 0
  }

  const isLiked = (discussion: Discussion) => {
    return discussion.likes && discussion.likes.length > 0
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Discussions</h1>
            <p className="text-muted-foreground">
              Ask questions and connect with other students
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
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

        {/* Stats Bar */}
        <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-green-600" />
            <span className="font-semibold">{onlineUsers} online</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            <span className="font-semibold">{discussions.length} discussions</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-purple-600" />
            <span className="font-semibold">
              {discussions.reduce((acc, d) => acc + d._count.comments, 0)} comments
            </span>
          </div>
        </div>

        {/* Sort Tabs */}
        <Tabs value={sortBy} onValueChange={(v) => setSortBy(v as any)} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="new">
              <Clock className="h-4 w-4 mr-2" />
              New
            </TabsTrigger>
            <TabsTrigger value="trending">
              <Flame className="h-4 w-4 mr-2" />
              Trending
            </TabsTrigger>
            <TabsTrigger value="popular">
              <TrendingUp className="h-4 w-4 mr-2" />
              Popular
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {sortedDiscussions.length === 0 ? (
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
            {sortedDiscussions.map((discussion) => {
              const userVote = getUserVote(discussion)
              const liked = isLiked(discussion)
              
              return (
                <Card
                  key={discussion.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => router.push(`/discussions/${discussion.id}`)}
                >
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      {/* Voting Column */}
                      <div className="flex flex-col items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="sm"
                          variant={userVote === 1 ? "default" : "ghost"}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleVote(discussion.id, userVote === 1 ? 0 : 1)
                          }}
                          className="h-8 w-8 p-0"
                        >
                          <ThumbsUp className="h-4 w-4" />
                        </Button>
                        <span className="font-bold text-lg">
                          {discussion.upvotes - discussion.downvotes}
                        </span>
                        <Button
                          size="sm"
                          variant={userVote === -1 ? "default" : "ghost"}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleVote(discussion.id, userVote === -1 ? 0 : -1)
                          }}
                          className="h-8 w-8 p-0"
                        >
                          <ThumbsDown className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {discussion.isPinned && (
                            <Pin className="h-4 w-4 text-blue-600" />
                          )}
                          {sortBy === 'trending' && getTrendingScore(discussion) > 10 && (
                            <Badge variant="destructive" className="gap-1">
                              <Flame className="h-3 w-3" />
                              Hot
                            </Badge>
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

                      {/* Admin Actions */}
                      {isAdmin && (
                        <div className="flex gap-2">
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
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <div className="flex items-center gap-1">
                        <UserIcon className="h-4 w-4" />
                        <span>{discussion.user.name || 'Anonymous'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="h-4 w-4" />
                        <span>{discussion._count.comments} replies</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        <span>{discussion.viewCount} views</span>
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 gap-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleLike(discussion.id)
                          }}
                        >
                          <Heart className={`h-3 w-3 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
                          <span>{discussion._count.likes}</span>
                        </Button>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
                      </div>
                      {discussion.isHidden && isAdmin && (
                        <Badge variant="secondary">Hidden</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
