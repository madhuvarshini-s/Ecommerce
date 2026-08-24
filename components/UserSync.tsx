'use client'

import { useEffect, useRef } from 'react'
import { useUser } from '@clerk/nextjs'

export function UserSync() {
  const { isSignedIn, isLoaded } = useUser()
  const synced = useRef(false)

  useEffect(() => {
    if (isLoaded && isSignedIn && !synced.current) {
      synced.current = true
      fetch('/api/auth/sync', { method: 'POST' }).catch(console.error)
    }
  }, [isLoaded, isSignedIn])

  return null
}
