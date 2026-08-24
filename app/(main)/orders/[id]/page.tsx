'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice, formatDate, getOrderStatusColor } from '@/lib/utils'
import { ArrowLeft, MapPin, Package, CheckCircle, Circle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const STATUS_STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const

interface OrderItem {
  id: string
  quantity: number
  price: string | number
  product: { id: string; name: string; imageUrl: string; category: string }
}

interface ShippingAddress {
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  postalCode: string
}

interface Order {
  id: string
  totalAmount: string | number
  status: string
  shippingAddress: ShippingAddress
  createdAt: string
  orderItems: OrderItem[]
}

export default function OrderDetailPage() {
  const params = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${params.id}`)
        if (!res.ok) return
        setOrder(await res.json())
      } finally {
        setLoading(false)
      }
    }
    fetchOrder()
  }, [params.id])

  if (loading) {
    return (
      <div className="container mx-auto px-4 max-w-4xl py-8 space-y-4">
        <div className="h-6 w-32 shimmer rounded mb-6" />
        <div className="h-32 shimmer rounded-xl" />
        <div className="h-48 shimmer rounded-xl" />
        <div className="h-64 shimmer rounded-xl" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 max-w-4xl py-16 text-center">
        <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-40" />
        <h2 className="text-xl font-semibold mb-2">Order not found</h2>
        <Link href="/orders"><Button variant="outline">Back to Orders</Button></Link>
      </div>
    )
  }

  const isCancelled = order.status === 'CANCELLED'
  const currentStep = isCancelled ? -1 : STATUS_STEPS.indexOf(order.status as typeof STATUS_STEPS[number])
  const addr = order.shippingAddress

  return (
    <div className="container mx-auto px-4 max-w-4xl py-8">
      <Link href="/orders">
        <Button variant="ghost" size="sm" className="mb-6 gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Button>
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold">Order #{order.id.slice(-8).toUpperCase()}</h1>
          <p className="text-muted-foreground text-sm mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <Badge className={`text-sm border px-4 py-1.5 ${getOrderStatusColor(order.status)}`}>
          {order.status}
        </Badge>
      </div>

      {/* Status Tracker */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Order Status</CardTitle>
        </CardHeader>
        <CardContent>
          {isCancelled ? (
            <div className="flex items-center gap-3 text-destructive">
              <XCircle className="w-6 h-6" />
              <span className="font-semibold">This order has been cancelled</span>
            </div>
          ) : (
            <div className="relative">
              {/* Progress bar */}
              <div className="absolute top-4 left-4 right-4 h-0.5 bg-muted" />
              <div
                className="absolute top-4 left-4 h-0.5 bg-primary transition-all duration-500"
                style={{ width: `${(currentStep / (STATUS_STEPS.length - 1)) * (100 - 8)}%` }}
              />
              <div className="relative flex justify-between">
                {STATUS_STEPS.map((step, index) => {
                  const isCompleted = index <= currentStep
                  const isCurrent = index === currentStep
                  return (
                    <div key={step} className="flex flex-col items-center gap-2">
                      <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isCompleted
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'bg-muted text-muted-foreground'
                      } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}>
                        {isCompleted ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </div>
                      <span className={`text-xs font-medium hidden sm:block ${isCompleted ? 'text-primary' : 'text-muted-foreground'}`}>
                        {step.charAt(0) + step.slice(1).toLowerCase()}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ordered Items ({order.orderItems.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.orderItems.map((item) => {
                const price = parseFloat(item.price.toString())
                return (
                  <div key={item.id} className="flex items-center gap-4 py-3 border-b last:border-0">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <Image
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.product.id}`}>
                        <p className="font-medium text-sm hover:text-primary transition-colors line-clamp-2">
                          {item.product.name}
                        </p>
                      </Link>
                      <p className="text-xs text-muted-foreground">{item.product.category}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatPrice(price)} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-sm flex-shrink-0">
                      {formatPrice(price * item.quantity)}
                    </span>
                  </div>
                )
              })}

              <div className="pt-3 border-t space-y-1">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(order.totalAmount.toString())}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Shipping Address */}
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" /> Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p className="font-semibold">{addr.fullName}</p>
              <p className="text-muted-foreground">{addr.email}</p>
              <p className="text-muted-foreground">{addr.phone}</p>
              <p className="mt-2">{addr.address}</p>
              <p>{addr.city}, {addr.state} {addr.postalCode}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
