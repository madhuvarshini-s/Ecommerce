import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST() {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clerkUser = await currentUser()
    if (!clerkUser) {
      return NextResponse.json({ error: 'User not found in Clerk' }, { status: 404 })
    }

    const email = clerkUser.emailAddresses[0]?.emailAddress ?? ''
    const name = `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim() || 'User'

    const user = await prisma.user.upsert({
      where: { clerkUserId: userId },
      update: { name, email },
      create: {
        clerkUserId: userId,
        name,
        email,
        role: 'USER',
      },
    })

    return NextResponse.json({ user })
  } catch (error) {
    console.error('[AUTH_SYNC]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
