import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { prisma } from './db'
import bcrypt from 'bcryptjs'
import { trackLoginAttempt, isAccountLocked, createActiveSession, detectSuspiciousActivity } from './security'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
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
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Invalid credentials')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        const ipAddress = credentials.ipAddress || 'unknown'
        const userAgent = credentials.userAgent

        if (!user || !user.password) {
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
          throw new Error('Account is temporarily locked due to multiple failed login attempts. Please try again later.')
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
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

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          ipAddress,
          userAgent,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = (user as any).role
        token.ipAddress = (user as any).ipAddress
        token.userAgent = (user as any).userAgent
      }
      return token
    },
    async session({ session, token }) {
      if (session?.user) {
        (session.user as any).id = token.id as string
        (session.user as any).role = token.role as string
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
    signIn: '/auth/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
}
