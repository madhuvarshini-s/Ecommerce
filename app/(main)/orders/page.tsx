'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { formatPrice, formatDateShort, getOrderStatusColor } from '@/lib/utils'
import { Package, ChevronRight, ShoppingBag } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface Order {
  id: string
  totalAmount: string | number
  status: string
  createdAt: string
  orderItems: { id: string }[]
}

function OrderSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between">
          <div className="space-y-2">
            <div className="h-4 w-32 shimmer rounded" />
            <div className="h-3 w-24 shimmer rounded" />
          </div>
          <div className="h-6 w-20 shimmer rounded-full" />
        </div>
        <div className="mt-4 flex justify-between">
          <div className="h-5 w-24 shimmer rounded" />
          <div className="h-8 w-28 shimmer rounded" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/orders')
        const data = await res.json()
        setOrders(Array.isArray(data) ? data : [])
      } catch {
        setOrders([])
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [])

  return (
    <div className="container mx-auto px-4 max-w-4xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Orders</h1>
        <p className="text-muted-foreground mt-1">Track and manage your orders</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <OrderSkeleton key={i} />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24">
          <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
          <p className="text-muted-foreground mb-6">Start shopping to see your orders here</p>
          <Link href="/products">
            <Button size="lg">
              <ShoppingBag className="w-4 h-4 mr-2" /> Browse Products
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="card-hover">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-sm">
                        Order #{order.id.slice(-8).toUpperCase()}
                      </h3>
                      <Badge className={`text-xs border ${getOrderStatusColor(order.status)}`}>
                        {order.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDateShort(order.createdAt)} · {order.orderItems.length} item{order.orderItems.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-lg text-primary">
                      {formatPrice(order.totalAmount.toString())}
                    </span>
                    <Link href={`/orders/${order.id}`}>
                      <Button variant="outline" size="sm" id={`view-order-${order.id}`}>
                        View Details <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
