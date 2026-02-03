'use client'

import { useEffect, useState } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, BarChart3, Upload, FileText } from 'lucide-react'

type Props = {
  userRole: string
}

export function AdminClient({ userRole }: Props) {
  const [analytics, setAnalytics] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [analyticsRes, usersRes] = await Promise.all([
        fetch('/api/admin/analytics'),
        userRole === 'INSTRUCTOR' ? fetch('/api/admin/users') : Promise.resolve({ json: () => [] }),
      ])

      const analyticsData = await analyticsRes.json()
      const usersData = userRole === 'INSTRUCTOR' ? await usersRes.json() : { users: [] }

      setAnalytics(analyticsData)
      setUsers(usersData.users || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {userRole === 'INSTRUCTOR' ? 'Admin Dashboard' : 'Teaching Assistant Panel'}
          </h1>
          <p className="text-muted-foreground">
            Manage course content, students, and view analytics
          </p>
        </div>

        <Tabs defaultValue="analytics" className="space-y-6">
          <TabsList>
            <TabsTrigger value="analytics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            {userRole === 'INSTRUCTOR' && (
              <>
                <TabsTrigger value="users">
                  <Users className="h-4 w-4 mr-2" />
                  Users
                </TabsTrigger>
                <TabsTrigger value="content">
                  <Upload className="h-4 w-4 mr-2" />
                  Content
                </TabsTrigger>
              </>
            )}
            <TabsTrigger value="discussions">
              <FileText className="h-4 w-4 mr-2" />
              Discussions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.totalStudents || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Completed Lessons</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.completedLessons || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Avg Quiz Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.averageQuizScore || 0}%</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Certificates Issued</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.certificates || 0}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest lesson completions by students</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.recentProgress?.map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="font-medium">{item.user.name}</p>
                        <p className="text-sm text-muted-foreground">{item.lesson.title}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {item.completedAt ? new Date(item.completedAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {userRole === 'INSTRUCTOR' && (
            <TabsContent value="users" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Users</CardTitle>
                  <CardDescription>Manage platform users and their roles</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {users.map((user) => (
                      <div key={user.id} className="flex items-center justify-between py-3 border-b last:border-0">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-medium capitalize">
                            {user.role.toLowerCase().replace('_', ' ')}
                          </span>
                          <p className="text-xs text-muted-foreground">
                            {user._count.progress} lessons completed
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {userRole === 'INSTRUCTOR' && (
            <TabsContent value="content" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Content Management</CardTitle>
                  <CardDescription>Upload and manage video content for lessons</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Video upload interface will be available in Phase 2. For now, videos can be managed directly through the database.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          <TabsContent value="discussions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Discussion Management</CardTitle>
                <CardDescription>Moderate discussions and answer student questions</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Discussion moderation interface coming soon. You can view and participate in discussions through the main discussions page.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
