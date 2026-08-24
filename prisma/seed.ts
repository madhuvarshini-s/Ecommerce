import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const products = [
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry-leading noise canceling with Dual Noise Sensor technology. Next-level music with Integrated Processor V1. Up to 30-hour battery life with quick charging (3 min charge for 3 hours of playback).',
    price: 349.99,
    imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80',
    category: 'Electronics',
    stock: 45,
  },
  {
    name: 'MacBook Air M3 13-inch',
    description: 'Supercharged by M3 chip. Up to 18 hours battery life. 13.6-inch Liquid Retina display. 8GB unified memory, 256GB SSD. Fanless design, thin and light at 2.7 pounds.',
    price: 1099.99,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
    category: 'Electronics',
    stock: 20,
  },
  {
    name: 'Apple Watch Series 10',
    description: 'Advanced health monitoring with blood oxygen sensor and ECG app. Always-On Retina display. Water resistant to 50 meters. GPS + Cellular connectivity.',
    price: 399.99,
    imageUrl: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800&q=80',
    category: 'Electronics',
    stock: 60,
  },
  {
    name: 'Classic Fit Oxford Shirt — White',
    description: 'Premium 100% cotton Oxford cloth. Button-down collar, chest pocket. Perfect for business casual or smart casual occasions. Machine washable, wrinkle resistant.',
    price: 59.99,
    imageUrl: 'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=800&q=80',
    category: 'Clothing',
    stock: 120,
  },
  {
    name: 'Slim Fit Chino Pants — Navy',
    description: 'Stretch cotton chino pants with slim fit silhouette. Four-pocket styling, button closure with zip fly. Great for work or weekends. Available in multiple colors.',
    price: 79.99,
    imageUrl: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80',
    category: 'Clothing',
    stock: 85,
  },
  {
    name: 'Premium Leather Tote Bag',
    description: 'Full-grain vegetable-tanned leather. Spacious main compartment with interior pockets. Comfortable shoulder straps with optional crossbody strap. Handcrafted in Italy.',
    price: 249.99,
    imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80',
    category: 'Accessories',
    stock: 30,
  },
  {
    name: 'Aviator Sunglasses — Gold Frame',
    description: 'Classic aviator style with UV400 protection. Lightweight metal frame with spring hinges. Anti-reflective polarized lenses. Includes protective case and cleaning cloth.',
    price: 129.99,
    imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80',
    category: 'Accessories',
    stock: 75,
  },
  {
    name: 'Atomic Habits — James Clear',
    description: 'Tiny Changes, Remarkable Results. No.1 New York Times Bestseller. Learn how to build good habits and break bad ones. Over 10 million copies sold worldwide.',
    price: 18.99,
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80',
    category: 'Books',
    stock: 200,
  },
  {
    name: 'The Psychology of Money',
    description: 'Timeless Lessons on Wealth, Greed, and Happiness by Morgan Housel. 19 short stories exploring the strange ways people think about money and teaches how to make better sense of one of life\'s most important topics.',
    price: 16.99,
    imageUrl: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=800&q=80',
    category: 'Books',
    stock: 150,
  },
  {
    name: 'Minimalist Desk Lamp — LED',
    description: 'Adjustable color temperature from 2700K to 6500K. 5 brightness levels. USB-C charging port built in. Touch controls with memory function. Energy efficient LED.',
    price: 89.99,
    imageUrl: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&q=80',
    category: 'Home',
    stock: 55,
  },
  {
    name: 'Scented Soy Candle Set — Luxury Collection',
    description: 'Set of 3 hand-poured soy wax candles with premium fragrance oils. Scents: Amber & Sandalwood, French Lavender, Sea Salt & Driftwood. 45-hour burn time each.',
    price: 44.99,
    imageUrl: 'https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=800&q=80',
    category: 'Home',
    stock: 90,
  },
  {
    name: 'Mechanical Keyboard — TKL RGB',
    description: 'Tenkeyless compact layout with Cherry MX Red switches. Per-key RGB backlighting with 16.8M colors. Aluminum frame, detachable USB-C cable. N-key rollover.',
    price: 149.99,
    imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&q=80',
    category: 'Electronics',
    stock: 40,
  },
  {
    name: 'Merino Wool Crew Neck Sweater',
    description: 'Ultra-soft 100% merino wool. Temperature regulating, naturally odor resistant. Classic crew neck silhouette. Available in 12 colors. Ethically sourced from ZQ-certified farms.',
    price: 119.99,
    imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80',
    category: 'Clothing',
    stock: 65,
  },
  {
    name: 'Ceramic Pour-Over Coffee Set',
    description: 'Complete pour-over setup: ceramic dripper, glass server, and stainless steel gooseneck kettle. Brews 2-4 cups. Dishwasher safe. The perfect gift for coffee enthusiasts.',
    price: 74.99,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80',
    category: 'Home',
    stock: 35,
  },
  {
    name: 'Leather Bifold Wallet — Slim',
    description: 'Full-grain leather construction. RFID blocking technology. Holds up to 8 cards plus cash. Ultra-slim profile (8mm when full). Signature embossed interior.',
    price: 69.99,
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80',
    category: 'Accessories',
    stock: 5,
  },
]

async function main() {
  console.log('🌱 Starting seed...')

  // Delete existing data
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.cart.deleteMany()
  await prisma.product.deleteMany()

  console.log('🗑️  Cleared existing data')

  // Create products
  for (const product of products) {
    await prisma.product.create({ data: product })
  }

  console.log(`✅ Created ${products.length} products`)
  console.log('🎉 Seed completed!')
  console.log('')
  console.log('💡 To create an admin user:')
  console.log('   1. Sign up/sign in to the app')
  console.log('   2. Run: npx prisma studio')
  console.log('   3. Find your user in the User table')
  console.log('   4. Change role from USER to ADMIN')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
