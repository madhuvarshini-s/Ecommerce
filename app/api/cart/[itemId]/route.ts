import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { cartQuantitySchema } from '@/lib/validations'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { error, user } = await requireAuth()
    if (error) return error

    const { itemId } = await params
    const body = await req.json()
    const validated = cartQuantitySchema.safeParse(body)

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { quantity } = validated.data

    // Verify item belongs to user's cart
    const cart = await prisma.cart.findUnique({ where: { userId: user!.id } })
    if (!cart) {
      return NextResponse.json({ error: 'Cart not found' }, { status: 404 })
    }

    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cartId: cart.id },
      include: { product: true },
    })

    if (!item) {
      return NextResponse.json({ error: 'Cart item not found' }, { status: 404 })
    }

    if (quantity > item.product.stock) {
      return NextResponse.json(
        { error: `Only ${item.product.stock} items available in stock` },
        { status: 400 }
      )
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
      include: { product: true },
    })

    return NextResponse.json(updatedItem)
  } catch (error) {
    console.error('[CART_ITEM_PUT]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { error, user } = await requireAuth()
    if (error) return error

    const { itemId } = await params

    // Verify item belongs to user's cart
    const cart = await prisma.cart.findUnique({ where: { userId: user!.id } })
    if (!cart) {
      return NextResponse.json({ error: 'Cart not found' }, { status: 404 })
    }

    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cartId: cart.id },
    })

    if (!item) {
      return NextResponse.json({ error: 'Cart item not found' }, { status: 404 })
    }

    await prisma.cartItem.delete({ where: { id: itemId } })

    return NextResponse.json({ message: 'Item removed from cart' })
  } catch (error) {
    console.error('[CART_ITEM_DELETE]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
