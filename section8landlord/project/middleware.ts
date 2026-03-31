import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

/**
 * Middleware to handle password change requirements
 * Redirects users with mustChangePassword flag to the change-password page
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public paths and auth-related pages
  const publicPaths = [
    '/auth/change-password',
    '/auth/student-login',
    '/auth/admin-login',
    '/api/auth',
    '/api/webhooks',
    '/_next',
    '/favicon',
    '/public',
    '/funnel',
    '/',
    '/home',
    '/landing',
    '/buy',
    '/terms',
    '/privacy',
    '/refund-policy',
    '/contact',
    '/blog',
  ]

  // Skip for static files and API routes
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/webhooks/') ||
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/public/') ||
    pathname === '/auth/change-password' ||
    pathname === '/auth/student-login' ||
    pathname === '/auth/admin-login'
  ) {
    return NextResponse.next()
  }

  // Check if path starts with any public prefix
  const isPublicPath = publicPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )

  if (isPublicPath) {
    return NextResponse.next()
  }

  // Get the session token
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  // If user has mustChangePassword flag, redirect to change-password page
  if (token?.mustChangePassword) {
    const changePasswordUrl = new URL('/auth/change-password', request.url)
    return NextResponse.redirect(changePasswordUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
