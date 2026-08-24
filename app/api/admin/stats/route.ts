import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET() {
  try {
    const { error } = await requireAdmin()
    if (error) return error

    const [
      totalProducts,
      totalOrders,
      totalUsers,
      pendingOrders,
      salesResult,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      }),
      prisma.product.count({ where: { stock: { lte: 5 } } }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
    ])

    return NextResponse.json({
      totalProducts,
      totalOrders,
      totalUsers,
      pendingOrders,
      totalSales: salesResult._sum.totalAmount ?? 0,
      lowStockProducts,
      recentOrders,
    })
  } catch (error) {
    console.error('[ADMIN_STATS]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
