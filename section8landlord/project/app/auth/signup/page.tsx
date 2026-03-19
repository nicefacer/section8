import { notFound } from 'next/navigation'

// Public signup is disabled - accounts are created via payment flow only
// Admin can create student accounts manually from /admin
export default function SignupPage() {
  notFound()
}
