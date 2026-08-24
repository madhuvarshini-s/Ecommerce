import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { orderSchema } from '@/lib/validations'
import { Decimal } from '@prisma/client/runtime/library'

export async function GET() {
  try {
    const { error, user } = await requireAuth()
    if (error) return error

    const orders = await prisma.order.findMany({
      where: { userId: user!.id },
      include: {
        orderItems: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('[ORDERS_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { error, user } = await requireAuth()
    if (error) return error

    const body = await req.json()
    const validated = orderSchema.safeParse(body)

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { shippingAddress } = validated.data

    // Get cart with items
    const cart = await prisma.cart.findUnique({
      where: { userId: user!.id },
      include: {
        items: {
          include: { product: true },
        },
      },
    })

    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    // Use transaction for atomic operation
    const order = await prisma.$transaction(async (tx) => {
      // Verify all products are available and calculate total
      let totalAmount = new Decimal(0)

      for (const item of cart.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        })

        if (!product) {
          throw new Error(`Product ${item.productId} not found`)
        }

        if (product.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`
          )
        }

        totalAmount = totalAmount.add(product.price.mul(item.quantity))
      }

      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId: user!.id,
          totalAmount,
          status: 'PENDING',
          shippingAddress,
          orderItems: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: {
          orderItems: {
            include: { product: true },
          },
        },
      })

      // Deduct stock for each product
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      // Clear the cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } })

      return newOrder
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('[ORDER_POST]', error)

    if (error instanceof Error) {
      if (
        error.message.includes('Insufficient stock') ||
        error.message.includes('not found')
      ) {
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
    }

    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
