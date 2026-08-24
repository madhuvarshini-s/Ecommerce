'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight, PackageOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'

interface CartItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    price: string | number
    imageUrl: string
    category: string
    stock: number
  }
}

function CartSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="w-20 h-20 shimmer rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 shimmer rounded" />
                <div className="h-3 w-24 shimmer rounded" />
                <div className="h-4 w-32 shimmer rounded" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function CartPage() {
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [clearing, setClearing] = useState(false)

  async function fetchCart() {
    try {
      const res = await fetch('/api/cart')
      const data = await res.json()
      setItems(data.items ?? [])
    } catch {
      toast.error('Failed to load cart')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCart() }, [])

  async function updateQuantity(itemId: string, newQty: number) {
    setUpdatingId(itemId)
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQty }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to update quantity')
      } else {
        setItems((prev) => prev.map((item) => item.id === itemId ? { ...item, quantity: newQty } : item))
        router.refresh()
      }
    } catch {
      toast.error('Failed to update quantity')
    } finally {
      setUpdatingId(null)
    }
  }

  async function removeItem(itemId: string) {
    setUpdatingId(itemId)
    try {
      const res = await fetch(`/api/cart/${itemId}`, { method: 'DELETE' })
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== itemId))
        toast.success('Item removed from cart')
        router.refresh()
      }
    } catch {
      toast.error('Failed to remove item')
    } finally {
      setUpdatingId(null)
    }
  }

  async function clearCart() {
    setClearing(true)
    try {
      const res = await fetch('/api/cart', { method: 'DELETE' })
      if (res.ok) {
        setItems([])
        toast.success('Cart cleared')
        router.refresh()
      }
    } catch {
      toast.error('Failed to clear cart')
    } finally {
      setClearing(false)
    }
  }

  const subtotal = items.reduce((sum, item) => {
    const price = parseFloat(item.product.price.toString())
    return sum + price * item.quantity
  }, 0)

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="container mx-auto px-4 max-w-5xl py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Shopping Cart</h1>
          {!loading && (
            <p className="text-muted-foreground mt-1">
              {totalItems > 0 ? `${totalItems} item${totalItems > 1 ? 's' : ''} in your cart` : 'Your cart is empty'}
            </p>
          )}
        </div>
        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={clearCart}
            disabled={clearing}
            id="clear-cart-btn"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            {clearing ? 'Clearing...' : 'Clear Cart'}
          </Button>
        )}
      </div>

      {loading ? (
        <CartSkeleton />
      ) : items.length === 0 ? (
        <div className="text-center py-24">
          <PackageOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
          <p className="text-muted-foreground mb-6">Add some products to get started</p>
          <Link href="/products">
            <Button size="lg">
              <ShoppingCart className="w-4 h-4 mr-2" /> Start Shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const price = parseFloat(item.product.price.toString())
              const subtotalItem = price * item.quantity
              return (
                <Card key={item.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        <Image
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.product.id}`}>
                          <h3 className="font-semibold text-sm hover:text-primary transition-colors line-clamp-2">
                            {item.product.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.product.category}</p>
                        <p className="text-sm font-bold text-primary mt-1">{formatPrice(price)}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.product.stock} available
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <button
                          className="text-muted-foreground hover:text-destructive transition-colors"
                          onClick={() => removeItem(item.id)}
                          disabled={updatingId === item.id}
                          id={`remove-${item.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            disabled={item.quantity <= 1 || updatingId === item.id}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            id={`qty-minus-${item.id}`}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            disabled={item.quantity >= item.product.stock || updatingId === item.id}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            id={`qty-plus-${item.id}`}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm font-bold">{formatPrice(subtotalItem)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.map((item) => {
                  const price = parseFloat(item.product.price.toString())
                  return (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground line-clamp-1 flex-1 mr-2">
                        {item.product.name} ×{item.quantity}
                      </span>
                      <span className="font-medium flex-shrink-0">{formatPrice(price * item.quantity)}</span>
                    </div>
                  )
                })}
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between text-sm text-muted-foreground mb-2">
                    <span>Shipping</span>
                    <span className="text-green-600">Free</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(subtotal)}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/checkout" className="w-full">
                  <Button size="lg" className="w-full" id="checkout-btn">
                    Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
