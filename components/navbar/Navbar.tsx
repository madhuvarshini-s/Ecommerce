import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/db'
import { NavbarClient } from './NavbarClient'

export async function Navbar() {
  const { userId } = await auth()

  let cartCount = 0
  let isAdmin = false

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        cart: {
          include: { items: true },
        },
      },
    })

    if (user) {
      cartCount = user.cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0
      isAdmin = user.role === 'ADMIN'
    }
  }

  return <NavbarClient cartCount={cartCount} isAdmin={isAdmin} />
}
