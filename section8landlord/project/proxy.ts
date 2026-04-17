import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { rateLimit, getClientIdentifier, rateLimitConfigs } from './lib/rate-limit'

// ── Attribution cookie config ──────────────────────────────────────────────
// s8_tid: httpOnly tracking token that anchors gclid + UTMs to every /funnel
// request. Survives internal nav + Whop round-trip (Whop preserves this via
// `metadata[s8_tid]` URL param appended server-side in /api/payment-link).
const TID_COOKIE = 's8_tid'
const TID_MAX_AGE_SECONDS = 60 * 60 * 24 * 30 // 30 days (Google Ads default window)

function generateTid(): string {
  // UUID-like token using Web Crypto (available in Edge runtime)
  const ts = Date.now().toString(36)
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(12)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return `t_${ts}_${rand}`
}

/**
 * Handle attribution tracking for public funnel pages.
 * - Generates/refreshes the s8_tid cookie
 * - Fire-and-forget POSTs click metadata to /api/attribution/capture
 * Returns a response with the cookie set.
 */
function handleFunnelAttribution(req: NextRequest): NextResponse {
  const { searchParams, origin, pathname } = req.nextUrl
  const response = NextResponse.next()

  const existingTid = req.cookies.get(TID_COOKIE)?.value
  const tid = existingTid || generateTid()
  const isNewTid = !existingTid

  const gclid = searchParams.get('gclid')
  const gbraid = searchParams.get('gbraid')
  const wbraid = searchParams.get('wbraid')
  const utmSource = searchParams.get('utm_source')
  const utmMedium = searchParams.get('utm_medium')
  const utmCampaign = searchParams.get('utm_campaign')
  const utmContent = searchParams.get('utm_content')
  const utmTerm = searchParams.get('utm_term')

  const hasTrackingParams = Boolean(
    gclid || gbraid || wbraid || utmSource || utmMedium || utmCampaign
  )

  // (Re)set cookie on every funnel visit so the 30-day window slides forward.
  response.cookies.set({
    name: TID_COOKIE,
    value: tid,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: TID_MAX_AGE_SECONDS,
    path: '/',
  })

  // Expose tid to Server Components via request header (for future use).
  response.headers.set('x-s8-tid', tid)

  if (isNewTid || hasTrackingParams) {
    const ipAddress =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown'
    const userAgent = req.headers.get('user-agent') || 'unknown'
    const referrer = req.headers.get('referer') || null

    // Fire-and-forget — do not await. Attribution is best-effort; webhook has fallbacks.
    fetch(`${origin}/api/attribution/capture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tid,
        gclid,
        gbraid,
        wbraid,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        ipAddress,
        userAgent,
        referrer,
        pathname,
        isNewTid,
      }),
      keepalive: true,
    }).catch(() => {})
  }

  return response
}

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // ── Public funnel pages: attribution only, no auth ──────────────────
  // These routes are publicly accessible (landing, sales, thankyou, etc.)
  // and must NOT be gated by the auth check below. We run attribution
  // tracking (s8_tid cookie + gclid capture) and return immediately.
  if (path.startsWith('/funnel/')) {
    return handleFunnelAttribution(req)
  }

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
    // Public funnel routes — attribution tracking only, no auth
    "/funnel/:path*",
    // Authenticated app routes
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
