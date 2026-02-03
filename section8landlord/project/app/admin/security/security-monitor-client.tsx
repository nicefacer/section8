'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Shield, AlertTriangle, Lock, Users, Activity, Eye, Ban } from 'lucide-react'
import { toast } from 'sonner'

interface SecurityMonitorClientProps {
  securityEvents: any[]
  loginAttempts: any[]
  lockedAccounts: any[]
  activeSessions: any[]
  multipleSessionUsers: any[]
}

export function SecurityMonitorClient({
  securityEvents,
  loginAttempts,
  lockedAccounts,
  activeSessions,
  multipleSessionUsers,
}: SecurityMonitorClientProps) {
  const [loading, setLoading] = useState(false)

  const unlockAccount = async (userId: string) => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/security/unlock-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })

      if (res.ok) {
        toast.success('Account unlocked successfully')
        window.location.reload()
      } else {
        toast.error('Failed to unlock account')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const revokeSession = async (sessionId: string) => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/security/revoke-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })

      if (res.ok) {
        toast.success('Session revoked successfully')
        window.location.reload()
      } else {
        toast.error('Failed to revoke session')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const getEventBadge = (eventType: string) => {
    const colors: Record<string, string> = {
      SUSPICIOUS_LOGIN: 'bg-yellow-500',
      MULTIPLE_DEVICES: 'bg-orange-500',
      RAPID_IP_CHANGE: 'bg-red-500',
      EXCESSIVE_API_CALLS: 'bg-purple-500',
      ACCOUNT_LOCKED: 'bg-red-600',
      PASSWORD_CHANGED: 'bg-blue-500',
      EMAIL_CHANGED: 'bg-green-500',
    }
    return colors[eventType] || 'bg-gray-500'
  }

  const failedLoginCount = loginAttempts.filter(a => !a.successful).length
  const suspiciousEvents = securityEvents.filter(e => 
    ['SUSPICIOUS_LOGIN', 'MULTIPLE_DEVICES', 'RAPID_IP_CHANGE', 'EXCESSIVE_API_CALLS'].includes(e.eventType)
  ).length

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link href="/admin" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Admin
          </Link>
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-red-500" />
            <div>
              <h1 className="text-3xl font-bold">Security Monitor</h1>
              <p className="text-muted-foreground">Track login attempts, suspicious activity, and active sessions</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Lock className="h-4 w-4 text-red-500" />
                Locked Accounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{lockedAccounts.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                Failed Logins (Recent)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{failedLoginCount}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Eye className="h-4 w-4 text-yellow-500" />
                Suspicious Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{suspiciousEvents}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-500" />
                Active Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeSessions.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="events" className="space-y-4">
          <TabsList>
            <TabsTrigger value="events">Security Events</TabsTrigger>
            <TabsTrigger value="logins">Login Attempts</TabsTrigger>
            <TabsTrigger value="locked">Locked Accounts</TabsTrigger>
            <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
            <TabsTrigger value="multiple">Multiple Devices</TabsTrigger>
          </TabsList>

          {/* Security Events */}
          <TabsContent value="events">
            <Card>
              <CardHeader>
                <CardTitle>Security Events</CardTitle>
                <CardDescription>Recent security-related events and alerts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {securityEvents.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No security events</p>
                  ) : (
                    securityEvents.map((event) => (
                      <div key={event.id} className="flex items-start justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={getEventBadge(event.eventType)}>
                              {event.eventType.replace(/_/g, ' ')}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(event.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="font-medium">{event.user?.email || 'Unknown user'}</p>
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                          {event.ipAddress && (
                            <p className="text-xs text-muted-foreground mt-1">IP: {event.ipAddress}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Login Attempts */}
          <TabsContent value="logins">
            <Card>
              <CardHeader>
                <CardTitle>Recent Login Attempts</CardTitle>
                <CardDescription>All login attempts (successful and failed)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {loginAttempts.map((attempt) => (
                    <div key={attempt.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={attempt.successful ? 'default' : 'destructive'}>
                            {attempt.successful ? 'Success' : 'Failed'}
                          </Badge>
                          <span className="font-medium">{attempt.email}</span>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          IP: {attempt.ipAddress} • {new Date(attempt.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Locked Accounts */}
          <TabsContent value="locked">
            <Card>
              <CardHeader>
                <CardTitle>Locked Accounts</CardTitle>
                <CardDescription>Accounts temporarily locked due to failed login attempts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lockedAccounts.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No locked accounts</p>
                  ) : (
                    lockedAccounts.map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{user.email}</p>
                          <p className="text-sm text-muted-foreground">
                            Failed attempts: {user.failedLoginAttempts}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Locked until: {new Date(user.accountLockedUntil!).toLocaleString()}
                          </p>
                          {user.lastLoginIp && (
                            <p className="text-xs text-muted-foreground">Last IP: {user.lastLoginIp}</p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => unlockAccount(user.id)}
                          disabled={loading}
                        >
                          <Ban className="h-4 w-4 mr-2" />
                          Unlock
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Active Sessions */}
          <TabsContent value="sessions">
            <Card>
              <CardHeader>
                <CardTitle>Active Sessions</CardTitle>
                <CardDescription>All currently active user sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {activeSessions.map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{session.user.email}</p>
                        <div className="text-sm text-muted-foreground">
                          IP: {session.ipAddress}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Last active: {new Date(session.lastActivity).toLocaleString()}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => revokeSession(session.id)}
                        disabled={loading}
                      >
                        Revoke
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Multiple Devices */}
          <TabsContent value="multiple">
            <Card>
              <CardHeader>
                <CardTitle>Users with Multiple Active Sessions</CardTitle>
                <CardDescription>Potential account sharing detection</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {multipleSessionUsers.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No users with multiple sessions</p>
                  ) : (
                    multipleSessionUsers.map((item) => (
                      <div key={item.user.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-medium">{item.user.email}</p>
                            <Badge variant="secondary">{item.sessionCount} active sessions</Badge>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {item.sessions.map((session: any) => (
                            <div key={session.id} className="flex items-center justify-between p-2 bg-muted rounded">
                              <div className="text-sm">
                                <div>IP: {session.ipAddress}</div>
                                <div className="text-xs text-muted-foreground">
                                  Last active: {new Date(session.lastActivity).toLocaleString()}
                                </div>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => revokeSession(session.id)}
                                disabled={loading}
                              >
                                Revoke
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
