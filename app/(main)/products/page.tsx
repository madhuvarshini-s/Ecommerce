'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import { Search, Filter, SlidersHorizontal, ShoppingCart, Eye, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatPrice } from '@/lib/utils'

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Accessories', 'Books', 'Home']

interface Product {
  id: string
  name: string
  description: string
  price: { toString: () => string } | number | string
  imageUrl: string
  category: string
  stock: number
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

function ProductSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="h-52 shimmer" />
        <div className="p-4 space-y-3">
          <div className="h-3 w-20 rounded shimmer" />
          <div className="h-4 w-full rounded shimmer" />
          <div className="h-4 w-3/4 rounded shimmer" />
          <div className="flex justify-between items-center pt-1">
            <div className="h-5 w-20 rounded shimmer" />
            <div className="h-8 w-24 rounded shimmer" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function ProductsPage() {
  const { isSignedIn } = useUser()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [products, setProducts] = useState<Product[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [addingId, setAddingId] = useState<string | null>(null)

  const search = searchParams.get('search') ?? ''
  const category = searchParams.get('category') ?? ''
  const sort = searchParams.get('sort') ?? 'createdAt_desc'
  const page = parseInt(searchParams.get('page') ?? '1')

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category && category !== 'All') params.set('category', category)
      if (sort) params.set('sort', sort)
      params.set('page', String(page))
      params.set('limit', '12')

      const res = await fetch(`/api/products?${params.toString()}`)
      const data = await res.json()
      setProducts(data.products ?? [])
      setPagination(data.pagination ?? null)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [search, category, sort, page])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'All') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page')
    router.push(`/products?${params.toString()}`)
  }

  async function addToCart(productId: string) {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }
    setAddingId(productId)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to add to cart')
      } else {
        toast.success('Added to cart!')
        router.refresh()
      }
    } catch {
      toast.error('Failed to add to cart')
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="container mx-auto px-4 max-w-7xl py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">All Products</h1>
        <p className="text-muted-foreground">
          {pagination ? `${pagination.total} products available` : 'Browse our collection'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="product-search"
            placeholder="Search products..."
            className="pl-10"
            defaultValue={search}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                updateParam('search', (e.target as HTMLInputElement).value)
              }
            }}
          />
        </div>

        <Select value={category || 'All'} onValueChange={(v) => updateParam('category', v)}>
          <SelectTrigger className="w-full sm:w-44" id="category-filter">
            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(v) => updateParam('sort', v)}>
          <SelectTrigger className="w-full sm:w-44" id="sort-filter">
            <SlidersHorizontal className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt_desc">Newest First</SelectItem>
            <SelectItem value="price_asc">Price: Low to High</SelectItem>
            <SelectItem value="price_desc">Price: High to Low</SelectItem>
            <SelectItem value="name_asc">Name: A–Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active filters */}
      {(search || (category && category !== 'All')) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {search && (
            <Badge variant="secondary" className="gap-1">
              Search: &quot;{search}&quot;
              <button onClick={() => updateParam('search', '')} className="ml-1 hover:text-destructive">×</button>
            </Badge>
          )}
          {category && category !== 'All' && (
            <Badge variant="secondary" className="gap-1">
              {category}
              <button onClick={() => updateParam('category', '')} className="ml-1 hover:text-destructive">×</button>
            </Badge>
          )}
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24">
          <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h3 className="text-xl font-semibold mb-2">No products found</h3>
          <p className="text-muted-foreground mb-6">Try adjusting your filters or search term</p>
          <Button variant="outline" onClick={() => router.push('/products')}>Clear Filters</Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <Card key={product.id} className="card-hover overflow-hidden group flex flex-col">
                <CardContent className="p-0 flex flex-col flex-1">
                  <div className="relative h-52 bg-muted overflow-hidden">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    {product.stock === 0 && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm bg-black/60 px-3 py-1 rounded-full">Out of Stock</span>
                      </div>
                    )}
                    {product.stock > 0 && product.stock <= 5 && (
                      <Badge variant="warning" className="absolute top-2 left-2">Low Stock</Badge>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <Badge variant="secondary" className="text-xs w-fit mb-2">{product.category}</Badge>
                    <h3 className="font-semibold text-sm line-clamp-2 flex-1 mb-2">{product.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{product.description}</p>

                    <div className="flex items-center justify-between mb-3">
                      <span className="text-lg font-bold text-primary">{formatPrice(product.price.toString())}</span>
                      <span className={`text-xs font-medium ${product.stock > 0 ? 'text-green-600' : 'text-destructive'}`}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Link href={`/products/${product.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full" id={`view-${product.id}`}>
                          <Eye className="w-3.5 h-3.5 mr-1" /> Details
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        className="flex-1"
                        disabled={product.stock === 0 || addingId === product.id}
                        onClick={() => addToCart(product.id)}
                        id={`add-cart-${product.id}`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                        {addingId === product.id ? 'Adding...' : 'Add'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
                id="prev-page"
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground px-4">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => updateParam('page', String(page + 1))}
                id="next-page"
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
