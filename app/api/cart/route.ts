import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { cartItemSchema } from '@/lib/validations'

export async function GET() {
  try {
    const { error, user } = await requireAuth()
    if (error) return error

    const cart = await prisma.cart.findUnique({
      where: { userId: user!.id },
      include: {
        items: {
          include: {
            product: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!cart) {
      return NextResponse.json({ cart: null, items: [] })
    }

    return NextResponse.json({ cart, items: cart.items })
  } catch (error) {
    console.error('[CART_GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { error, user } = await requireAuth()
    if (error) return error

    const body = await req.json()
    const validated = cartItemSchema.safeParse(body)

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { productId, quantity } = validated.data

    // Verify product exists and has enough stock
    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }
    if (product.stock < quantity) {
      return NextResponse.json(
        { error: `Only ${product.stock} items available in stock` },
        { status: 400 }
      )
    }

    // Get or create cart
    let cart = await prisma.cart.findUnique({ where: { userId: user!.id } })
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: user!.id } })
    }

    // Upsert cart item
    const existingItem = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    })

    let cartItem
    if (existingItem) {
      const newQty = existingItem.quantity + quantity
      if (newQty > product.stock) {
        return NextResponse.json(
          { error: `Only ${product.stock} items available in stock` },
          { status: 400 }
        )
      }
      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
        include: { product: true },
      })
    } else {
      cartItem = await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
        include: { product: true },
      })
    }

    return NextResponse.json(cartItem, { status: 201 })
  } catch (error) {
    console.error('[CART_POST]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    const { error, user } = await requireAuth()
    if (error) return error

    const cart = await prisma.cart.findUnique({ where: { userId: user!.id } })
    if (!cart) {
      return NextResponse.json({ message: 'Cart already empty' })
    }

    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })

    return NextResponse.json({ message: 'Cart cleared' })
  } catch (error) {
    console.error('[CART_DELETE]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
