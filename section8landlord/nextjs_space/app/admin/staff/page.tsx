'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'
import {
  Users,
  UserPlus,
  Shield,
  GraduationCap,
  Headphones,
  Copy,
  Check,
  Loader2,
  ArrowLeft,
  Mail,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'

interface StaffUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  lastLoginAt: string | null
}

const roleConfig = {
  ADMIN: {
    label: 'Admin',
    icon: Shield,
    color: 'bg-red-500',
    description: 'Full system access',
  },
  INSTRUCTOR: {
    label: 'Instructor',
    icon: GraduationCap,
    color: 'bg-blue-500',
    description: 'Course management & content',
  },
  TEACHING_ASSISTANT: {
    label: 'Teaching Assistant',
    icon: Headphones,
    color: 'bg-green-500',
    description: 'Student support & Q&A',
  },
}

export default function StaffManagementPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { toast } = useToast()

  const [users, setUsers] = useState<StaffUser[]>([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState<string>('all')

  // Create user dialog
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'TEACHING_ASSISTANT' })
  const [createdCredentials, setCreatedCredentials] = useState<{
    email: string
    password: string
    loginUrl: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  // Delete confirmation
  const [deleteUser, setDeleteUser] = useState<StaffUser | null>(null)

  // Role change
  const [changingRole, setChangingRole] = useState<string | null>(null)

  const currentUserRole = (session?.user as any)?.role
  const isAdmin = currentUserRole === 'ADMIN'

  useEffect(() => {
    fetchUsers()
  }, [roleFilter])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (roleFilter !== 'all') params.append('role', roleFilter)

      const response = await fetch(`/api/admin/staff?${params}`)
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive',
      })
      return
    }

    try {
      setCreating(true)
      const response = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create user')
      }

      setCreatedCredentials({
        email: newUser.email,
        password: data.tempPassword,
        loginUrl: data.loginUrl,
      })

      toast({
        title: 'User Created!',
        description: 'Welcome email has been sent with login credentials.',
      })

      fetchUsers()
      setNewUser({ name: '', email: '', role: 'TEACHING_ASSISTANT' })
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setCreating(false)
    }
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      setChangingRole(userId)
      const response = await fetch('/api/admin/staff', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update role')
      }

      toast({
        title: 'Role Updated',
        description: 'User role has been changed successfully.',
      })

      fetchUsers()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setChangingRole(null)
    }
  }

  const handleDeleteUser = async () => {
    if (!deleteUser) return

    try {
      const response = await fetch(`/api/admin/staff?userId=${deleteUser.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to remove user')
      }

      toast({
        title: 'User Removed',
        description: 'User has been demoted to student role.',
      })

      fetchUsers()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setDeleteUser(null)
    }
  }

  const copyCredentials = () => {
    if (!createdCredentials) return
    const text = `Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nLogin: ${createdCredentials.loginUrl}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Admin
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Users className="h-6 w-6 text-blue-600" />
                  Staff Management
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Create and manage staff accounts
                </p>
              </div>
            </div>

            <Dialog
              open={isCreateOpen}
              onOpenChange={(open) => {
                setIsCreateOpen(open)
                if (!open) {
                  setCreatedCredentials(null)
                  setNewUser({ name: '', email: '', role: 'TEACHING_ASSISTANT' })
                }
              }}
            >
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Staff Member
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                {createdCredentials ? (
                  <>
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2 text-green-600">
                        <Check className="h-5 w-5" />
                        Account Created!
                      </DialogTitle>
                      <DialogDescription>
                        A welcome email has been sent. You can also share these credentials directly.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Email:</span>
                        <span className="font-mono">{createdCredentials.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Password:</span>
                        <span className="font-mono font-bold text-blue-600">
                          {createdCredentials.password}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Login URL:</span>
                        <a
                          href={createdCredentials.loginUrl}
                          className="text-blue-600 hover:underline"
                        >
                          {createdCredentials.loginUrl}
                        </a>
                      </div>
                    </div>

                    <div className="text-amber-600 text-sm flex items-start gap-2 mt-2">
                      <span>⚠️</span>
                      <span>
                        This password will only be shown once. The user should change it after first login.
                      </span>
                    </div>

                    <DialogFooter>
                      <Button variant="outline" onClick={copyCredentials}>
                        {copied ? (
                          <Check className="h-4 w-4 mr-2" />
                        ) : (
                          <Copy className="h-4 w-4 mr-2" />
                        )}
                        {copied ? 'Copied!' : 'Copy Credentials'}
                      </Button>
                      <Button onClick={() => setIsCreateOpen(false)}>Done</Button>
                    </DialogFooter>
                  </>
                ) : (
                  <>
                    <DialogHeader>
                      <DialogTitle>Add New Staff Member</DialogTitle>
                      <DialogDescription>
                        Create an account for a new team member. They will receive an email with their login credentials.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          placeholder="John Doe"
                          value={newUser.name}
                          onChange={(e) =>
                            setNewUser({ ...newUser, name: e.target.value })
                          }
                        />
                      </div>

                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="john@example.com"
                          value={newUser.email}
                          onChange={(e) =>
                            setNewUser({ ...newUser, email: e.target.value })
                          }
                        />
                      </div>

                      <div>
                        <Label>Role</Label>
                        <Select
                          value={newUser.role}
                          onValueChange={(value) =>
                            setNewUser({ ...newUser, role: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="TEACHING_ASSISTANT">
                              <div className="flex items-center gap-2">
                                <Headphones className="h-4 w-4 text-green-600" />
                                Teaching Assistant
                              </div>
                            </SelectItem>
                            <SelectItem value="INSTRUCTOR">
                              <div className="flex items-center gap-2">
                                <GraduationCap className="h-4 w-4 text-blue-600" />
                                Instructor
                              </div>
                            </SelectItem>
                            {isAdmin && (
                              <SelectItem value="ADMIN">
                                <div className="flex items-center gap-2">
                                  <Shield className="h-4 w-4 text-red-600" />
                                  Admin
                                </div>
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-500 mt-1">
                          {roleConfig[newUser.role as keyof typeof roleConfig]?.description}
                        </p>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateUser} disabled={creating}>
                        {creating ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          <>
                            <Mail className="h-4 w-4 mr-2" />
                            Create & Send Invite
                          </>
                        )}
                      </Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {Object.entries(roleConfig).map(([role, config]) => {
            const Icon = config.icon
            const count = users.filter((u) => u.role === role).length
            return (
              <Card key={role}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">{config.label}s</p>
                      <p className="text-3xl font-bold">{count}</p>
                    </div>
                    <div className={`${config.color} p-3 rounded-full`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Filter */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle>Staff Members</CardTitle>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="ADMIN">Admins</SelectItem>
                <SelectItem value="INSTRUCTOR">Instructors</SelectItem>
                <SelectItem value="TEACHING_ASSISTANT">Teaching Assistants</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No staff members found</p>
                <Button className="mt-4" onClick={() => setIsCreateOpen(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add First Staff Member
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => {
                    const config = roleConfig[user.role as keyof typeof roleConfig]
                    const Icon = config?.icon || Users
                    const isCurrentUser = (session?.user as any)?.id === user.id

                    return (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`${config?.color} text-white`}
                          >
                            <Icon className="h-3 w-3 mr-1" />
                            {config?.label || user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(user.createdAt)}</TableCell>
                        <TableCell>{formatDate(user.lastLoginAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {!isCurrentUser && (
                              <>
                                <Select
                                  value={user.role}
                                  onValueChange={(value) =>
                                    handleRoleChange(user.id, value)
                                  }
                                  disabled={changingRole === user.id}
                                >
                                  <SelectTrigger className="w-40">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="TEACHING_ASSISTANT">
                                      Teaching Assistant
                                    </SelectItem>
                                    <SelectItem value="INSTRUCTOR">
                                      Instructor
                                    </SelectItem>
                                    {isAdmin && (
                                      <SelectItem value="ADMIN">Admin</SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>

                                {isAdmin && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => setDeleteUser(user)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
                              </>
                            )}
                            {isCurrentUser && (
                              <Badge variant="outline">You</Badge>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Staff Member?</AlertDialogTitle>
            <AlertDialogDescription>
              This will demote <strong>{deleteUser?.name}</strong> to a student role.
              They will lose access to admin features but keep their course progress.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              className="bg-red-600 hover:bg-red-700"
            >
              Remove Staff Access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
