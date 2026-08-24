'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import { Minus, Plus, ShoppingCart, ArrowLeft, Package, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'

interface Product {
  id: string
  name: string
  description: string
  price: string | number
  imageUrl: string
  category: string
  stock: number
}

function ProductDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 max-w-6xl py-8">
      <div className="h-6 w-32 shimmer rounded mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="h-96 shimmer rounded-xl" />
        <div className="space-y-4">
          <div className="h-4 w-24 shimmer rounded" />
          <div className="h-8 w-full shimmer rounded" />
          <div className="h-8 w-3/4 shimmer rounded" />
          <div className="h-4 w-full shimmer rounded" />
          <div className="h-4 w-5/6 shimmer rounded" />
          <div className="h-10 w-32 shimmer rounded mt-4" />
          <div className="h-12 w-full shimmer rounded mt-6" />
        </div>
      </div>
    </div>
  )
}

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { isSignedIn } = useUser()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`)
        if (!res.ok) {
          router.push('/products')
          return
        }
        const data = await res.json()
        setProduct(data)
      } catch {
        router.push('/products')
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [params.id, router])

  async function addToCart() {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }
    if (!product) return

    setAdding(true)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, quantity }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to add to cart')
      } else {
        toast.success(`${quantity} item(s) added to cart!`)
        router.refresh()
      }
    } catch {
      toast.error('Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <ProductDetailSkeleton />
  if (!product) return null

  const price = parseFloat(product.price.toString())
  const isOutOfStock = product.stock === 0
  const maxQty = Math.min(product.stock, 10)

  return (
    <div className="container mx-auto px-4 max-w-6xl py-8">
      <Link href="/products">
        <Button variant="ghost" size="sm" className="mb-6 gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Button>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <div className="relative rounded-2xl overflow-hidden bg-muted h-80 md:h-[480px] shadow-sm">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white font-bold text-xl">Out of Stock</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary">
              <Tag className="w-3 h-3 mr-1" /> {product.category}
            </Badge>
            {product.stock > 0 && product.stock <= 5 && (
              <Badge variant="warning">Only {product.stock} left!</Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold mb-4">{product.name}</h1>

          <div className="text-3xl font-extrabold text-primary mb-6">
            {formatPrice(price)}
          </div>

          <p className="text-muted-foreground leading-relaxed mb-8">{product.description}</p>

          <Card className="mb-8">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">
                    {isOutOfStock ? (
                      <span className="text-destructive">Out of Stock</span>
                    ) : (
                      <span className="text-green-600">{product.stock} available in stock</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">Ships within 2-5 business days</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {!isOutOfStock && (
            <div className="mb-6">
              <label className="text-sm font-medium mb-2 block">Quantity</label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  id="qty-decrease"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-semibold text-lg">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  disabled={quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  id="qty-increase"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">(max {maxQty})</span>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              size="xl"
              className="flex-1"
              disabled={isOutOfStock || adding}
              onClick={addToCart}
              id="add-to-cart-btn"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {isOutOfStock ? 'Out of Stock' : adding ? 'Adding...' : `Add ${quantity} to Cart`}
            </Button>
            {isSignedIn && (
              <Link href="/cart" className="flex-1">
                <Button variant="outline" size="xl" className="w-full">View Cart</Button>
              </Link>
            )}
          </div>

          <div className="mt-8 pt-8 border-t grid grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">✓ Free returns within 30 days</div>
            <div className="flex items-center gap-2">✓ Secure payment</div>
            <div className="flex items-center gap-2">✓ Quality guaranteed</div>
            <div className="flex items-center gap-2">✓ Fast shipping</div>
          </div>
        </div>
      </div>
    </div>
  )
}
