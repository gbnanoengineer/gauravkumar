'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function MediaRedirect() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/admin/contact')
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-[50vh] font-mono">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent animate-spin mx-auto"></div>
        <p className="text-xs uppercase tracking-widest text-base-content/60">
          Redirecting to Contact & Media Manager...
        </p>
      </div>
    </div>
  )
}
