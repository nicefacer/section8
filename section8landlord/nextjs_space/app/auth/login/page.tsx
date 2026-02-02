'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// Redirect old login page to new student login
export default function LoginPage() {
  const router = useRouter()
  
  useEffect(() => {
    router.replace('/auth/student-login')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
      <div className="text-white text-center">
        <p>Redirecting to student login...</p>
      </div>
    </div>
  )
}
