'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Users, Plus, UserPlus, Lock, Globe, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { NavHeader } from '@/components/nav-header'

export default function GroupsClient() {
  const { data: session } = useSession()
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPublic: true,
    maxMembers: 10,
  })

  useEffect(() => {
    fetchGroups()
  }, [])

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups')
      if (res.ok) {
        const data = await res.json()
        setGroups(data.groups)
      }
    } catch (error) {
      console.error('Error fetching groups:', error)
      toast.error('Failed to load groups')
    } finally {
      setLoading(false)
    }
  }

  const createGroup = async () => {
    if (!formData.name) {
      toast.error('Group name is required')
      return
    }
    setCreating(true)
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        toast.success('Group created successfully!')
        setShowCreateDialog(false)
        setFormData({ name: '', description: '', isPublic: true, maxMembers: 10 })
        fetchGroups()
      }
    } catch (error) {
      console.error('Error creating group:', error)
      toast.error('Failed to create group')
    } finally {
      setCreating(false)
    }
  }

  const joinGroup = async (groupId: string) => {
    try {
      const res = await fetch(`/api/groups/${groupId}/join`, { method: 'POST' })
      if (res.ok) {
        toast.success('Joined group successfully!')
        fetchGroups()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to join group')
      }
    } catch (error) {
      console.error('Error joining group:', error)
      toast.error('Failed to join group')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
        <NavHeader />
        <div className="max-w-7xl mx-auto p-6">Loading...</div>
      </div>
    )
  }

  const userRole = (session?.user as any)?.role
  const isAdmin = userRole === 'INSTRUCTOR'

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <Link href="/dashboard" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <Users className="h-6 sm:h-8 w-6 sm:w-8" />
              Study Groups
            </h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">
              {isAdmin ? 'Create and manage study groups' : 'Join groups to learn together and stay motivated'}
            </p>
          </div>
          {isAdmin && (
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Group
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Study Group</DialogTitle>
                  <DialogDescription>
                    Start a new group to learn together
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Group Name</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Section 8 Beginners 2025"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="What is this group about?"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Max Members</label>
                    <Input
                      type="number"
                      min={2}
                      max={50}
                      value={formData.maxMembers}
                      onChange={(e) => setFormData({ ...formData, maxMembers: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isPublic"
                      checked={formData.isPublic}
                      onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                      className="h-4 w-4"
                    />
                    <label htmlFor="isPublic" className="text-sm">
                      Public group (anyone can join)
                    </label>
                  </div>
                  <Button onClick={createGroup} disabled={creating} className="w-full">
                    {creating ? 'Creating...' : 'Create Group'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => {
          const isMember = group.members.some((m: any) => m.user.email === session?.user?.email)
          const isFull = group._count.members >= group.maxMembers

          return (
            <Card key={group.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{group.name}</CardTitle>
                    <CardDescription className="mt-1 line-clamp-2">
                      {group.description || 'No description'}
                    </CardDescription>
                  </div>
                  {group.isPublic ? (
                    <Globe className="h-4 w-4 text-green-600" />
                  ) : (
                    <Lock className="h-4 w-4 text-gray-600" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Members</span>
                    <Badge variant={isFull ? 'destructive' : 'secondary'}>
                      {group._count.members}/{group.maxMembers}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Posts</span>
                    <span>{group._count.posts}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Created by {group.createdBy.name}
                  </div>
                  {isMember ? (
                    <Link href={`/groups/${group.id}`}>
                      <Button variant="outline" size="sm" className="w-full">
                        View Group
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => joinGroup(group.id)}
                      disabled={isFull || !group.isPublic}
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      {isFull ? 'Group Full' : 'Join Group'}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {groups.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No study groups yet. Create the first one!</p>
          </CardContent>
        </Card>
      )}
    </div>
  </div>
)
}
