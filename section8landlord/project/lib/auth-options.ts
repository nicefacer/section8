import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { supabaseAdmin } from './supabase-db'
import bcrypt from 'bcryptjs'
import { trackLoginAttempt, isAccountLocked, createActiveSession, detectSuspiciousActivity } from './security'

export const authOptions: NextAuthOptions = {
  // Note: Using Supabase client directly with proper RLS for security
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        ipAddress: { label: 'IP', type: 'text' },
        userAgent: { label: 'UA', type: 'text' },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            console.error('[Auth] Missing credentials')
            throw new Error('Invalid credentials')
          }

          const { data: user, error } = await (supabaseAdmin.from('User') as any)
            .select('*')
            .eq('email', credentials.email.toLowerCase())
            .single()
          
          if (error && error.code !== 'PGRST116') {
            console.error('[Auth] Database error:', error)
          }

          const ipAddress = credentials.ipAddress || 'unknown'
          const userAgent = credentials.userAgent

          if (!user || !user.password) {
            console.error('[Auth] User not found or no password:', credentials.email)
            // Track failed attempt (user not found)
            await trackLoginAttempt({
              email: credentials.email,
              ipAddress,
              userAgent,
              successful: false,
            })
            throw new Error('Invalid credentials')
          }

          // Check if account is locked
          const locked = await isAccountLocked(user.id)
          if (locked) {
            console.error('[Auth] Account locked:', user.email)
            throw new Error('Account is temporarily locked due to multiple failed login attempts. Please try again later.')
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          )

          if (!isPasswordValid) {
            console.error('[Auth] Invalid password for:', user.email)
            // Track failed attempt (wrong password)
            await trackLoginAttempt({
              email: credentials.email,
              ipAddress,
              userAgent,
              successful: false,
              userId: user.id,
            })
            throw new Error('Invalid credentials')
          }

          // Track successful login
          await trackLoginAttempt({
            email: credentials.email,
            ipAddress,
            userAgent,
            successful: true,
            userId: user.id,
          })

          // Detect suspicious activity
          await detectSuspiciousActivity(user.id, ipAddress)

          console.log('[Auth] Login successful for:', user.email)
          
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            mustChangePassword: user.mustChangePassword,
            hasPaid: user.hasPaid,
            ipAddress,
            userAgent,
          }
        } catch (error) {
          console.error('[Auth] Authorization error:', error)
          throw error
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id as string
        token.role = (user as any).role
        token.mustChangePassword = (user as any).mustChangePassword
        token.hasPaid = (user as any).hasPaid
        token.ipAddress = (user as any).ipAddress
        token.userAgent = (user as any).userAgent
      }
      
      // Update token when session is updated (e.g., after password change)
      if (trigger === 'update') {
        const { data: dbUser } = await (supabaseAdmin.from('User') as any)
          .select('mustChangePassword, hasPaid, role')
          .eq('id', token.id as string)
          .single()
        
        if (dbUser) {
          token.mustChangePassword = dbUser.mustChangePassword
          token.hasPaid = dbUser.hasPaid
          token.role = dbUser.role
        }
      }
      
      return token
    },
    async session({ session, token }) {
      if (session?.user) {
        (session.user as any).id = token.id as string
        (session.user as any).role = token.role as string
        (session.user as any).mustChangePassword = token.mustChangePassword as boolean
        (session.user as any).hasPaid = token.hasPaid as boolean
      }
      return session
    },
  },
  events: {
    async signIn({ user }) {
      // Create active session tracking
      if (user?.id) {
        const sessionToken = Math.random().toString(36).substring(2)
        await createActiveSession({
          userId: user.id,
          sessionToken,
          ipAddress: (user as any).ipAddress || 'unknown',
          userAgent: (user as any).userAgent,
        })
      }
    },
  },
  pages: {
    signIn: '/auth/student-login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
}
