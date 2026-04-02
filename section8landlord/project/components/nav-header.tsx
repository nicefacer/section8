'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { useState } from 'react'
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
import { User, Settings, LogOut, LayoutDashboard, Users, BookOpen, Menu, Zap, Calculator, ChevronDown, Wrench, ExternalLink } from 'lucide-react'
import { ModeToggle } from './mode-toggle'

export function NavHeader() {
  const { data: session, status } = useSession() || {}
  const userRole = (session?.user as any)?.role
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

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
