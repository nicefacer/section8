import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { rateLimit, getClientIdentifier, rateLimitConfigs } from './lib/rate-limit'

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Get the token for authentication
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Skip authentication for change-password page and its API
  if (path === '/auth/change-password' || path === '/api/auth/change-password') {
    return NextResponse.next();
  }

  // Check if user is authenticated for protected routes
  if (!token) {
    // Redirect to login for protected page routes
    if (!path.startsWith('/api/')) {
      const loginPath = path.startsWith('/admin') ? '/auth/admin-login' : '/auth/student-login';
      return NextResponse.redirect(new URL(loginPath, req.url));
    }
    // Return 401 for protected API routes
    return new NextResponse(
      JSON.stringify({ error: 'Unauthorized', message: 'Authentication required' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Check if user must change password (redirect to change-password page)
  if (token?.mustChangePassword && !path.startsWith('/api/')) {
    return NextResponse.redirect(new URL('/auth/change-password', req.url));
  }

  // Apply rate limiting to API routes
  if (path.startsWith('/api/')) {
    const identifier = getClientIdentifier(req)
    
    // Use strict rate limiting for sensitive endpoints
    const isAuthEndpoint = path.includes('/auth/') || path.includes('/signup')
    const config = isAuthEndpoint ? rateLimitConfigs.apiStrict : rateLimitConfigs.api
    
    const rateLimitResult = rateLimit(identifier, config)
    
    if (!rateLimitResult.success) {
      return new NextResponse(
        JSON.stringify({
          error: 'Too many requests',
          message: 'Please slow down and try again later',
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': rateLimitResult.limit.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': new Date(rateLimitResult.reset).toISOString(),
            'Retry-After': Math.ceil((rateLimitResult.reset - Date.now()) / 1000).toString(),
          },
        }
      )
    }

    // Add rate limit headers to response
    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString())
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString())
    response.headers.set('X-RateLimit-Reset', new Date(rateLimitResult.reset).toISOString())
    
    return response
  }

  // Admin routes - only ADMIN and INSTRUCTOR can access
  if (path.startsWith("/admin")) {
    const allowedRoles = ["ADMIN", "INSTRUCTOR"];
    if (!allowedRoles.includes(token?.role as string)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/course/:path*",
    "/admin/:path*",
    "/profile/:path*",
    "/certificates/:path*",
    "/discussions/:path*",
    "/quiz/:path*",
    "/support/:path*",
    "/groups/:path*",
    "/leaderboard/:path*",
    "/peer-review/:path*",
    // Protect API routes - explicitly list protected routes to avoid issues with Turbopack
    // Excludes: /api/auth, /api/signup, /api/webhooks, /api/cron, /api/checkout, /api/leads
    "/api/activity/:path*",
    "/api/admin/:path*",
    "/api/analytics/:path*",
    "/api/certificates/:path*",
    "/api/chat/:path*",
    "/api/comments/:path*",
    "/api/deal-review/:path*",
    "/api/discussions/:path*",
    "/api/groups/:path*",
    "/api/leaderboard/:path*",
    "/api/modules/:path*",
    "/api/portfolio/:path*",
    "/api/profile/:path*",
    "/api/progress/:path*",
    "/api/quizzes/:path*",
    "/api/referrals/:path*",
    "/api/resources/:path*",
    "/api/support/:path*",
    "/api/upload/:path*",
  ],
};
