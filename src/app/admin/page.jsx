'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function AdminRedirect() {
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.replace('/admin/login')
      return
    }

    // Check if user has admin role
    if (session.user?.role !== 'admin' && session.user?.role !== 'super_admin') {
      router.replace('/admin/login')
      return
    }

    // Redirect authenticated admin to dashboard
    router.replace('/admin/dashboard')
  }, [session, status, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="text-center font-mono">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent animate-spin mx-auto mb-3"></div>
        <p className="text-xs uppercase tracking-widest text-base-content/60">Routing to Admin Operations...</p>
      </div>
    </div>
  )
}
