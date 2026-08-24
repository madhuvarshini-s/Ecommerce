import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'
import { ArrowRight, ShoppingBag, Star, Truck, Shield, RotateCcw, Zap } from 'lucide-react'

const CATEGORIES = [
  { name: 'Electronics', emoji: '⚡', color: 'from-blue-500 to-cyan-400', description: 'Gadgets & Devices' },
  { name: 'Clothing', emoji: '👕', color: 'from-pink-500 to-rose-400', description: 'Fashion & Apparel' },
  { name: 'Accessories', emoji: '💎', color: 'from-purple-500 to-indigo-400', description: 'Style Essentials' },
  { name: 'Books', emoji: '📚', color: 'from-amber-500 to-yellow-400', description: 'Knowledge & Stories' },
  { name: 'Home', emoji: '🏡', color: 'from-green-500 to-emerald-400', description: 'Living & Décor' },
]

const FEATURES = [
  { icon: Truck, title: 'Free Shipping', description: 'On orders over $50' },
  { icon: Shield, title: 'Secure Payments', description: '100% protected transactions' },
  { icon: RotateCcw, title: 'Easy Returns', description: '30-day return policy' },
  { icon: Star, title: 'Premium Quality', description: 'Curated top products' },
]

export default async function HomePage() {
  const featuredProducts = await prisma.product.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero min-h-[580px] flex items-center">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="max-w-2xl">
            <Badge variant="outline" className="mb-6 text-white border-white/40 bg-white/10 inline-flex gap-2">
              <Zap className="w-3 h-3" /> New Arrivals Available
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Shop the Future,{' '}
              <span className="underline decoration-white/50">Today</span>
            </h1>
            <p className="text-lg text-white/80 mb-8 max-w-lg">
              Discover thousands of premium products. From electronics to fashion — everything you need, delivered to your door.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/products">
                <Button size="xl" className="bg-white text-primary hover:bg-white/90 shadow-lg" id="hero-shop-btn">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Shop Now
                </Button>
              </Link>
              <Link href="/products">
                <Button size="xl" variant="outline" className="border-white/50 text-white hover:bg-white/10" id="hero-explore-btn">
                  Explore Categories <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-10">
              {[
                { value: '10K+', label: 'Products' },
                { value: '50K+', label: 'Customers' },
                { value: '4.9★', label: 'Rating' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-white/70">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="border-b bg-muted/30">
        <div className="container mx-auto px-4 max-w-7xl py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{feature.title}</div>
                  <div className="text-xs text-muted-foreground">{feature.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Shop by Category</h2>
            <p className="text-muted-foreground mt-1">Find what you&apos;re looking for</p>
          </div>
          <Link href="/products">
            <Button variant="ghost" size="sm">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((cat) => (
            <Link key={cat.name} href={`/products?category=${cat.name}`}>
              <Card className="card-hover cursor-pointer overflow-hidden group">
                <CardContent className="p-0">
                  <div className={`h-24 bg-gradient-to-br ${cat.color} flex items-center justify-center`}>
                    <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{cat.emoji}</span>
                  </div>
                  <div className="p-3 text-center">
                    <div className="font-semibold text-sm">{cat.name}</div>
                    <div className="text-xs text-muted-foreground">{cat.description}</div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-8 pb-16 container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Featured Products</h2>
            <p className="text-muted-foreground mt-1">Handpicked for you</p>
          </div>
          <Link href="/products">
            <Button variant="ghost" size="sm">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>No products yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <Card className="card-hover cursor-pointer overflow-hidden group h-full">
                  <CardContent className="p-0">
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
                        <div className="absolute top-2 left-2">
                          <Badge variant="warning">Low Stock</Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <Badge variant="secondary" className="text-xs mb-2">{product.category}</Badge>
                      <h3 className="font-semibold text-sm line-clamp-2 mb-1">{product.name}</h3>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-lg font-bold text-primary">{formatPrice(product.price.toString())}</span>
                        <span className="text-xs text-muted-foreground">
                          {product.stock > 0 ? `${product.stock} left` : 'Sold out'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="gradient-hero py-16">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Start Shopping?</h2>
          <p className="text-white/80 mb-8 max-w-md mx-auto">
            Join thousands of happy customers. Sign up today and get exclusive deals.
          </p>
          <Link href="/sign-up">
            <Button size="xl" className="bg-white text-primary hover:bg-white/90" id="cta-signup-btn">
              Create Free Account <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
