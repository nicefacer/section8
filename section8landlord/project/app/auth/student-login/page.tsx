'use client'

import { Suspense, useState, useEffect } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LogIn, AlertCircle, Home, GraduationCap, Target, Users, CheckCircle } from 'lucide-react'
import Image from 'next/image'

function StudentLoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [studentName, setStudentName] = useState('')

  // Try to get stored student name or from URL params
  useEffect(() => {
    // Check localStorage for returning student name
    const storedName = localStorage.getItem('studentName')
    const storedEmail = localStorage.getItem('studentEmail')
    
    // Also check URL params (for direct link from email)
    const nameParam = searchParams.get('name')
    const emailParam = searchParams.get('email')
    const passwordParam = searchParams.get('password')
    
    if (nameParam) {
      setStudentName(nameParam)
      localStorage.setItem('studentName', nameParam)
    } else if (storedName) {
      setStudentName(storedName)
    }
    
    if (emailParam) {
      setEmail(emailParam)
      localStorage.setItem('studentEmail', emailParam)
    } else if (storedEmail) {
      setEmail(storedEmail)
    }

    if (passwordParam) {
      setPassword(passwordParam)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Get client IP
      const ipResponse = await fetch('https://api.ipify.org?format=json').catch(() => ({ json: async () => ({ ip: 'unknown' }) }))
      const { ip } = await ipResponse.json()

      const result = await signIn('credentials', {
        redirect: false,
        email,
        password,
        ipAddress: ip,
        userAgent: navigator.userAgent,
      })

      if (result?.error) {
        setError(result.error)
      } else {
        // Get session to check user role and store name
        const session = await getSession()
        const userName = (session?.user as any)?.name
        const userRole = (session?.user as any)?.role
        
        // Store the student name for next login
        if (userName) {
          localStorage.setItem('studentName', userName)
        }
        localStorage.setItem('studentEmail', email)
        
        // Redirect based on role
        if (userRole === 'ADMIN' || userRole === 'INSTRUCTOR') {
          router.replace('/admin')
        } else {
          router.replace('/dashboard')
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Get first name for personalized greeting
  const firstName = studentName?.split(' ')[0] || ''

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-8">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8">
            {/* Personalized Welcome Message */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              {firstName ? (
                <>
                  <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
                    Hey {firstName}, Welcome Back To Class! 🎓
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400">
                    Ready to continue your Section 8 journey?
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
                    Welcome Back To Class! 🎓
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400">
                    Sign in to continue your learning journey
                  </p>
                </>
              )}
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-12"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-semibold"
              >
                {loading ? (
                  'Signing In...'
                ) : (
                  <>
                    <LogIn className="mr-2 h-5 w-5" />
                    Enter Class
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <a
                href="/home"
                className="text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 text-sm flex items-center justify-center gap-1"
              >
                <Home className="w-4 h-4" />
                Back to Home
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Brand & Mission */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 items-center justify-center p-12">
        <div className="max-w-lg text-center text-white">
          {/* Logo */}
          <div className="mb-8">
            <div className="w-32 h-32 mx-auto mb-6 bg-white rounded-2xl shadow-2xl flex items-center justify-center p-4">
              <Image
                src="/favicon.svg"
                alt="Section 8 Landlord Cashflow Academy"
                width={80}
                height={80}
                className="w-20 h-20"
              />
            </div>
            <h2 className="text-3xl font-bold mb-2">
              The Section 8 Landlord Cashflow Academy™
            </h2>
            <p className="text-blue-200 text-lg">
              Your Path to Government-Backed Wealth
            </p>
          </div>

          {/* Mission Statement */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 mb-8">
            <h3 className="text-xl font-semibold mb-4 flex items-center justify-center gap-2">
              <Target className="w-6 h-6" />
              Our Mission
            </h3>
            <p className="text-blue-100 leading-relaxed">
              To empower everyday investors with the knowledge, tools, and confidence to build 
              predictable, protected, and scalable wealth through government-backed Section 8 
              real estate investing. We transform beginners into certified Section 8 professionals.
            </p>
          </div>

          {/* Key Values */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <CheckCircle className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
              <p className="text-sm font-medium">Government-Backed Income</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <Users className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
              <p className="text-sm font-medium">800+ Certified Students</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function StudentLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900" />}>
      <StudentLoginContent />
    </Suspense>
  )
}
