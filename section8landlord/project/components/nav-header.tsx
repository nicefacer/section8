'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { User, Settings, LogOut, LayoutDashboard, Users, BookOpen, Menu, Zap, Calculator, ChevronDown, Wrench, ExternalLink, Bell, X } from 'lucide-react'
import { ModeToggle } from './mode-toggle'

export function NavHeader() {
  const { data: session, status } = useSession() || {}
  const userRole = (session?.user as any)?.role
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showAnnouncements, setShowAnnouncements] = useState(false)
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const isStudent = userRole === 'STUDENT'

  const fetchAnnouncements = useCallback(async () => {
    if (!isStudent) return
    try {
      const res = await fetch('/api/announcements')
      if (res.ok) {
        const data = await res.json()
        setAnnouncements(data.announcements || [])
        setUnreadCount((data.announcements || []).filter((a: any) => a.status === 'OPEN').length)
      }
    } catch (e) {
      console.error('Failed to fetch announcements:', e)
    }
  }, [isStudent])

  useEffect(() => {
    fetchAnnouncements()
  }, [fetchAnnouncements])

  const markAsRead = async (ticketId: string) => {
    try {
      await fetch(`/api/announcements/${ticketId}/read`, { method: 'POST' })
      setAnnouncements(prev => prev.map(a => a.id === ticketId ? { ...a, status: 'RESOLVED' } : a))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (e) {
      console.error('Failed to mark as read:', e)
    }
  }

  if (status === 'loading') {
    return null
  }

  if (!session) {
    return null
  }

  const NavLinks = ({ onClick, mobile }: { onClick?: () => void; mobile?: boolean }) => {
    if (userRole === 'INSTRUCTOR' || userRole === 'ADMIN') {
      return (
        <>
          <Link href="/admin" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Admin Dashboard
            </Button>
          </Link>
          <Link href="/admin/portfolios" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Portfolios
            </Button>
          </Link>
          <Link href="/admin/deal-engine" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Zap className="h-4 w-4 mr-2" />
              Deal Engine
            </Button>
          </Link>
          <Link href="/course" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <BookOpen className="h-4 w-4 mr-2" />
              Course Preview
            </Button>
          </Link>
        </>
      )
    } else if (userRole === 'TEACHING_ASSISTANT') {
      return (
        <>
          <Link href="/admin" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Users className="h-4 w-4 mr-2" />
              TA Panel
            </Button>
          </Link>
          <Link href="/support" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Support
            </Button>
          </Link>
          <Link href="/discussions" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Discussions
            </Button>
          </Link>
        </>
      )
    } else {
      return (
        <>
          <Link href="/dashboard" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
          <Link href="/course" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <BookOpen className="h-4 w-4 mr-2" />
              Course
            </Button>
          </Link>
          <Link href="/portfolio" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Portfolio
            </Button>
          </Link>
          {mobile ? (
            /* Mobile: indented list under Toolkits label */
            <>
              <div className="py-1 px-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <Wrench className="h-3 w-3" /> Toolkits
                </p>
              </div>
              <Link href="/toolkits" onClick={onClick}>
                <Button variant="ghost" size="sm" className="w-full justify-start pl-6 text-sm">
                  All Toolkits
                </Button>
              </Link>
              <Link href="/deal-engine" onClick={onClick}>
                <Button variant="ghost" size="sm" className="w-full justify-start pl-6 text-sm">
                  <Zap className="h-4 w-4 mr-2 text-blue-600" />
                  Find A Deal
                </Button>
              </Link>
              <Link href="/toolkits/deal-calculator" onClick={onClick}>
                <Button variant="ghost" size="sm" className="w-full justify-start pl-6 text-sm">
                  <Calculator className="h-4 w-4 mr-2 text-blue-600" />
                  Deal Calculator
                </Button>
              </Link>
            </>
          ) : (
            /* Desktop: Toolkits dropdown */
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Wrench className="h-4 w-4 mr-1" />
                  Toolkits
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                <DropdownMenuItem asChild>
                  <Link href="/toolkits" className="flex items-center gap-2 cursor-pointer">
                    <Wrench className="h-4 w-4" /> All Toolkits
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/deal-engine" className="flex items-center gap-2 cursor-pointer">
                    <Zap className="h-4 w-4 text-blue-600" /> Find A Deal
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/toolkits/deal-calculator" className="flex items-center gap-2 cursor-pointer">
                    <Calculator className="h-4 w-4 text-blue-600" /> Interactive Deal Calculator
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Link href="/discussions" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Discussions
            </Button>
          </Link>
          <Link href="/leaderboard" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Leaderboard
            </Button>
          </Link>
          <Link href="/certificates" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Certificates
            </Button>
          </Link>
          <Link href="/support" onClick={onClick}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Support
            </Button>
          </Link>
        </>
      )
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4 md:gap-6">
          {/* Mobile Menu Button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 mt-4">
                <NavLinks onClick={() => setMobileMenuOpen(false)} mobile={true} />
              </nav>
            </SheetContent>
          </Sheet>

          <Link href={userRole === 'ADMIN' || userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' ? '/admin' : '/dashboard'} className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
              S8
            </div>
            <span className="font-bold hidden sm:inline-block">
              Section 8 Cashflow
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <NavLinks />
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {isStudent && (
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setShowAnnouncements(!showAnnouncements)}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </Button>
              {showAnnouncements && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 max-h-[70vh] overflow-y-auto bg-background border rounded-xl shadow-2xl z-50">
                  <div className="sticky top-0 bg-background border-b p-3 flex items-center justify-between">
                    <h3 className="font-semibold text-sm">Announcements</h3>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowAnnouncements(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  {announcements.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground text-sm">
                      <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      No announcements
                    </div>
                  ) : (
                    <div className="divide-y">
                      {announcements.map((a: any) => {
                        const isUnread = a.status === 'OPEN'
                        const dateObj = new Date(a.createdAt)
                        const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                        const title = (a.subject || '').replace(/^📢\s*/, '')
                        return (
                          <div
                            key={a.id}
                            className={`p-3 cursor-pointer hover:bg-muted/50 transition-colors ${
                              isUnread ? 'bg-blue-50 dark:bg-blue-950/20' : ''
                            }`}
                            onClick={() => { if (isUnread) markAsRead(a.id) }}
                          >
                            <div className="flex items-start gap-2">
                              {isUnread && <div className="mt-1.5 h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />}
                              <div className="min-w-0 flex-1">
                                <p className={`text-sm ${isUnread ? 'font-semibold' : 'font-medium text-muted-foreground'}`}>{title}</p>
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.description}</p>
                                <p className="text-xs text-muted-foreground mt-1">{dateStr} at {timeStr}</p>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          <ModeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{session?.user?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {session?.user?.email}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {userRole?.toLowerCase()?.replace('_', ' ')}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={userRole === 'ADMIN' || userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' ? '/admin' : '/dashboard'} className="cursor-pointer">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/profile" className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={async () => {
                  await signOut({ redirect: false })
                  window.location.href = '/home'
                }}
                className="cursor-pointer text-red-600 dark:text-red-400"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
