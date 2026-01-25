import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { rateLimit, getClientIdentifier, rateLimitConfigs } from './lib/rate-limit'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Skip middleware for change-password page and its API
    if (path === '/auth/change-password' || path === '/api/auth/change-password') {
      return NextResponse.next();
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
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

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
    // Protect API routes except auth-related ones
    "/api/((?!auth|signup).*)",
  ],
};
