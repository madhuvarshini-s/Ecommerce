import { auth, currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function getCurrentUser() {
  const { userId } = await auth()
  if (!userId) return null

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  })

  return user
}

export async function requireAuth() {
  const { userId } = await auth()
  if (!userId) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), user: null }
  }

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  })

  if (!user) {
    // Auto-sync if user exists in Clerk but not in DB
    const clerkUser = await currentUser()
    if (clerkUser) {
      const newUser = await prisma.user.create({
        data: {
          clerkUserId: userId,
          name: `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim() || 'User',
          email: clerkUser.emailAddresses[0]?.emailAddress ?? '',
          role: 'USER',
        },
      })
      return { error: null, user: newUser }
    }
    return { error: NextResponse.json({ error: 'User not found' }, { status: 404 }), user: null }
  }

  return { error: null, user }
}

export async function requireAdmin() {
  const { error, user } = await requireAuth()
  if (error) return { error, user: null }

  if (user?.role !== 'ADMIN') {
    return {
      error: NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 }),
      user: null,
    }
  }

  return { error: null, user }
}
