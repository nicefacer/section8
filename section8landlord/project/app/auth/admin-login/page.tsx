'use client'

import { Suspense, useState, useEffect } from 'react'
import { signIn, signOut, getSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LogIn, AlertCircle, Shield, Lock } from 'lucide-react'

function AdminLoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [adminName, setAdminName] = useState('')

  // Try to get stored admin name
  useEffect(() => {
    const storedName = localStorage.getItem('adminName')
    const storedEmail = localStorage.getItem('adminEmail')
    const nameParam = searchParams.get('name')
    const emailParam = searchParams.get('email')
    
    if (nameParam) {
      setAdminName(nameParam)
      localStorage.setItem('adminName', nameParam)
    } else if (storedName) {
      setAdminName(storedName)
    }
    
    if (emailParam) {
      setEmail(emailParam)
      localStorage.setItem('adminEmail', emailParam)
    } else if (storedEmail) {
      setEmail(storedEmail)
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
        // Get session to check user role
        const session = await getSession()
        const userName = (session?.user as any)?.name
        const userRole = (session?.user as any)?.role
        
        // Store the admin name for next login
        if (userName) {
          localStorage.setItem('adminName', userName)
        }
        localStorage.setItem('adminEmail', email)
        
        // Check if user is admin/instructor
        if (userRole === 'ADMIN' || userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT') {
          router.replace('/admin')
        } else {
          setError('Access denied. This login is for administrators only.')
          // Sign out if not admin
          await signOut({ redirect: false })
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Get first name for personalized greeting
  const firstName = adminName?.split(' ')[0] || ''

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8">
          {/* Admin Badge */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-amber-100 dark:bg-amber-900 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-amber-600 dark:text-amber-400" />
            </div>
            {firstName ? (
              <>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
                  Hey {firstName}, Welcome Back To Duty! 🛡️
                </h1>
                <p className="text-slate-600 dark:text-slate-400">
                  Admin Control Center
                </p>
              </>
            ) : (
              <>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
                  Welcome Back To Duty! 🛡️
                </h1>
                <p className="text-slate-600 dark:text-slate-400">
                  Admin Control Center
                </p>
              </>
            )}
          </div>

          {/* Security Notice */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <Lock className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm">Authorized personnel only. All access is logged.</p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Admin Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@section8landlordcourse.online"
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
              className="w-full bg-amber-600 hover:bg-amber-700 text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                'Authenticating...'
              ) : (
                <>
                  <LogIn className="mr-2 h-5 w-5" />
                  Access Admin Panel
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
            <p className="text-center text-slate-500 dark:text-slate-400 text-sm">
              The Section 8 Landlord Cashflow Academy™
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900" />}>
      <AdminLoginContent />
    </Suspense>
  )
}
