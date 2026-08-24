# ShopSphere — Full-Stack E-Commerce Application

A complete, production-style e-commerce platform built with Next.js 15, TypeScript, Tailwind CSS, Clerk Authentication, NeonDB PostgreSQL, and Prisma ORM.

## 🚀 Features

### Customer Features
- 🛍️ Browse products with search, filter, and sort
- 🔍 View detailed product pages
- 🛒 Add to cart, update quantities, remove items
- 💳 Checkout with shipping form (mock payment)
- 📦 Order tracking with visual status timeline
- 👤 Clerk-powered authentication (sign up / sign in / sign out)
- 🔑 Profile managed via Clerk

### Admin Features
- 📊 Dashboard with stats (products, orders, users, revenue)
- ➕ Create / edit / delete products
- 📋 View all orders with status management
- 🔒 Role-based access control (ADMIN role required)

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Components | Custom UI (Radix UI primitives) |
| Auth | Clerk |
| Database | NeonDB (PostgreSQL) |
| ORM | Prisma |
| Validation | Zod |
| Icons | Lucide React |
| Notifications | Sonner |

## 📁 Folder Structure

```
app/
├── (main)/              # Main layout (navbar + footer)
│   ├── page.tsx         # Home page
│   ├── products/        # Product catalog + detail
│   ├── cart/            # Shopping cart
│   ├── checkout/        # Checkout page
│   └── orders/          # Order history + detail
├── admin/               # Admin panel (protected)
│   ├── page.tsx         # Dashboard
│   ├── products/        # Product management
│   └── orders/          # Order management
├── api/                 # REST API routes
│   ├── auth/sync/       # User sync endpoint
│   ├── products/        # Product CRUD
│   ├── cart/            # Cart management
│   ├── orders/          # Order creation + listing
│   └── admin/           # Admin-only endpoints
├── sign-in/             # Clerk sign-in page
└── sign-up/             # Clerk sign-up page

components/
├── ui/                  # Reusable UI primitives
├── navbar/              # Header/navigation
├── admin/               # Admin-specific components
├── Footer.tsx
└── UserSync.tsx         # Clerk → DB user sync

lib/
├── db.ts                # Prisma client singleton
├── auth.ts              # Server-side auth helpers
├── validations.ts       # Zod schemas
└── utils.ts             # Shared utilities

prisma/
├── schema.prisma        # Database schema
├── migrations/          # Migration history
└── seed.ts              # Seed data script
```

## ✅ Prerequisites

- Node.js 18+
- npm
- A [NeonDB](https://neon.tech) account
- A [Clerk](https://clerk.com) account

## 🗄️ NeonDB Setup

1. Create a project at [neon.tech](https://neon.tech)
2. Copy your **connection string** from the dashboard
3. Paste it as `DATABASE_URL` in your `.env` file

## 🔐 Clerk Setup

1. Create an application at [clerk.com](https://clerk.com)
2. Copy your **Publishable Key** and **Secret Key**
3. Paste them in `.env.local`
4. In your Clerk dashboard, make sure **Email + Password** or **OAuth** is enabled

## ⚙️ Environment Variables

Create `.env.local` in the project root:

```env
DATABASE_URL="your_neondb_postgresql_connection_string"

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key
CLERK_SECRET_KEY=sk_test_your_secret_key

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

Also create a `.env` file (for Prisma CLI):

```env
DATABASE_URL="your_neondb_postgresql_connection_string"
```

## 🔧 Prisma Setup

### Generate client
```bash
npx prisma generate
```

### Run migrations
```bash
npx prisma migrate dev --name init
```

### Push schema (alternative to migrate)
```bash
npx prisma db push
```

### Seed the database
```bash
npx prisma db seed
```

## 💻 Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed the database
npm run db:seed

# Open Prisma Studio (GUI)
npm run db:studio
```

## 🏃 Getting Started

```bash
git clone <repo-url>
cd ecommerce
npm install
# Add .env.local and .env files (see above)
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Visit `http://localhost:3000`

## 👑 How to Create an Admin User

1. **Sign up** on the app (`/sign-up`)
2. Run **Prisma Studio**: `npm run db:studio`
3. Open the `User` table
4. Find your user record
5. Change `role` from `USER` to `ADMIN`
6. Save and refresh the app
7. You should now see the **Admin Dashboard** link in the navbar

## 📡 API Documentation

### Products
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List products (supports `search`, `category`, `sort`, `page`, `limit`) |
| GET | `/api/products/:id` | Public | Get product by ID |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |

### Cart
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/cart` | User | Get user's cart |
| POST | `/api/cart` | User | Add item to cart |
| PUT | `/api/cart/:itemId` | User | Update item quantity |
| DELETE | `/api/cart/:itemId` | User | Remove item |
| DELETE | `/api/cart` | User | Clear cart |

### Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/orders` | User | Get user's orders |
| POST | `/api/orders` | User | Place order |
| GET | `/api/orders/:id` | User | Get order by ID (own orders only) |

### Admin
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/orders` | Admin | Get all orders |
| PUT | `/api/admin/orders/:id` | Admin | Update order status |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |

## 🔧 Troubleshooting

### `DATABASE_URL not found` when running Prisma CLI
Prisma CLI reads `.env`, not `.env.local`. Make sure both files exist.

### NeonDB connection timeout
The NeonDB serverless instance may be sleeping. The first request may take a few seconds. Add `connect_timeout=30` to your connection string.

### Clerk redirect not working
Make sure `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL` match your actual routes.

### Admin access denied
Make sure you've changed your `User.role` to `ADMIN` in Prisma Studio and signed out/in again.

### Images not loading
Make sure the image domain is added to `next.config.mjs` under `images.remotePatterns`.

## 🔒 Security Notes

- Order totals are calculated **server-side** — prices are always fetched from DB
- Role verification happens **server-side** on every admin API call
- Users can only access their **own orders**
- Cart stock validation prevents over-purchasing
- All secrets are in environment variables — never in source code
