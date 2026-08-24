import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from 'sonner'
import { UserSync } from '@/components/UserSync'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'ShopSphere — Premium E-Commerce',
    template: '%s | ShopSphere',
  },
  description: 'Discover premium products at ShopSphere. Shop electronics, clothing, accessories, books, and more with fast delivery and secure checkout.',
  keywords: ['ecommerce', 'online shopping', 'electronics', 'clothing', 'accessories'],
  openGraph: {
    title: 'ShopSphere — Premium E-Commerce',
    description: 'Discover premium products at ShopSphere.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <UserSync />
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              duration: 4000,
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  )
}
