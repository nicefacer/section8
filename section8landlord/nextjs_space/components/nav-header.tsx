'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { User, Settings, LogOut, LayoutDashboard, Users, BookOpen } from 'lucide-react'
import { ModeToggle } from './mode-toggle'

export function NavHeader() {
  const { data: session, status } = useSession() || {}
  const userRole = (session?.user as any)?.role

  if (status === 'loading') {
    return null
  }

  if (!session) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
              S8
            </div>
            <span className="font-bold hidden sm:inline-block">
              Section 8 Cashflow
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {userRole === 'INSTRUCTOR' ? (
              // Admin Navigation
              <>
                <Link href="/admin">
                  <Button variant="ghost" size="sm">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Admin Dashboard
                  </Button>
                </Link>
                <Link href="/admin/portfolios">
                  <Button variant="ghost" size="sm">
                    Portfolios
                  </Button>
                </Link>
                <Link href="/course">
                  <Button variant="ghost" size="sm">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Course Preview
                  </Button>
                </Link>
              </>
            ) : userRole === 'TEACHING_ASSISTANT' ? (
              // TA Navigation
              <>
                <Link href="/admin">
                  <Button variant="ghost" size="sm">
                    <Users className="h-4 w-4 mr-2" />
                    TA Panel
                  </Button>
                </Link>
                <Link href="/support">
                  <Button variant="ghost" size="sm">
                    Support
                  </Button>
                </Link>
                <Link href="/discussions">
                  <Button variant="ghost" size="sm">
                    Discussions
                  </Button>
                </Link>
              </>
            ) : (
              // Student Navigation
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Link href="/course">
                  <Button variant="ghost" size="sm">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Course
                  </Button>
                </Link>
                <Link href="/portfolio">
                  <Button variant="ghost" size="sm">
                    Portfolio
                  </Button>
                </Link>
                <Link href="/toolkits">
                  <Button variant="ghost" size="sm">
                    Toolkits
                  </Button>
                </Link>
                <Link href="/discussions">
                  <Button variant="ghost" size="sm">
                    Discussions
                  </Button>
                </Link>
                <Link href="/leaderboard">
                  <Button variant="ghost" size="sm">
                    Leaderboard
                  </Button>
                </Link>
                <Link href="/certificates">
                  <Button variant="ghost" size="sm">
                    Certificates
                  </Button>
                </Link>
                <Link href="/support">
                  <Button variant="ghost" size="sm">
                    Support
                  </Button>
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-4">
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
                <Link href="/dashboard" className="cursor-pointer">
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
                onClick={() => signOut({ callbackUrl: '/' })}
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
