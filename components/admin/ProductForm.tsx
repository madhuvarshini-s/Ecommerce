'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { toast } from 'sonner'
import { Loader2, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Books', 'Home']

interface ProductFormData {
  name: string
  description: string
  price: string
  imageUrl: string
  category: string
  stock: string
}

interface ProductFormProps {
  initialData?: ProductFormData & { id: string }
  mode: 'create' | 'edit'
}

export function ProductForm({ initialData, mode }: ProductFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<ProductFormData>({
    name: initialData?.name ?? '',
    description: initialData?.description ?? '',
    price: initialData?.price ?? '',
    imageUrl: initialData?.imageUrl ?? '',
    category: initialData?.category ?? '',
    stock: initialData?.stock ?? '',
  })
  const [errors, setErrors] = useState<Partial<ProductFormData>>({})
  const [loading, setLoading] = useState(false)
  const [imageError, setImageError] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof ProductFormData]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function validate(): boolean {
    const newErrors: Partial<ProductFormData> = {}
    if (!form.name.trim()) newErrors.name = 'Name is required'
    if (!form.description.trim()) newErrors.description = 'Description is required'
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) {
      newErrors.price = 'Price must be greater than 0'
    }
    if (!form.imageUrl.trim()) newErrors.imageUrl = 'Image URL is required'
    try { new URL(form.imageUrl) } catch { newErrors.imageUrl = 'Must be a valid URL' }
    if (!form.category) newErrors.category = 'Category is required'
    if (form.stock === '' || isNaN(Number(form.stock)) || Number(form.stock) < 0) {
      newErrors.stock = 'Stock cannot be negative'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      }

      const url = mode === 'create' ? '/api/products' : `/api/products/${initialData?.id}`
      const method = mode === 'create' ? 'POST' : 'PUT'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        if (data.details) {
          const fieldErrors: Partial<ProductFormData> = {}
          Object.entries(data.details).forEach(([key, val]) => {
            fieldErrors[key as keyof ProductFormData] = (val as string[])[0]
          })
          setErrors(fieldErrors)
        } else {
          toast.error(data.error ?? 'Operation failed')
        }
      } else {
        toast.success(mode === 'create' ? 'Product created!' : 'Product updated!')
        router.push('/admin/products')
        router.refresh()
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Fields */}
      <div className="lg:col-span-2 space-y-5">
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Sony WH-1000XM5 Headphones"
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Detailed product description..."
                rows={5}
                className={errors.description ? 'border-destructive' : ''}
              />
              {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="price">Price (USD) *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="29.99"
                  className={errors.price ? 'border-destructive' : ''}
                />
                {errors.price && <p className="text-xs text-destructive">{errors.price}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="stock">Stock Quantity *</Label>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="100"
                  className={errors.stock ? 'border-destructive' : ''}
                />
                {errors.stock && <p className="text-xs text-destructive">{errors.stock}</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar Fields */}
      <div className="space-y-5">
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={form.category} onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}>
                <SelectTrigger id="category" className={errors.category ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="imageUrl">Image URL *</Label>
              <Input
                id="imageUrl"
                name="imageUrl"
                value={form.imageUrl}
                onChange={(e) => { handleChange(e); setImageError(false) }}
                placeholder="https://images.unsplash.com/..."
                className={errors.imageUrl ? 'border-destructive' : ''}
              />
              {errors.imageUrl && <p className="text-xs text-destructive">{errors.imageUrl}</p>}
            </div>

            {/* Image Preview */}
            <div className="rounded-lg overflow-hidden bg-muted aspect-square relative">
              {form.imageUrl && !imageError ? (
                <Image
                  src={form.imageUrl}
                  alt="Preview"
                  fill
                  className="object-cover"
                  sizes="200px"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                  <ImageIcon className="w-10 h-10 opacity-30" />
                  <p className="text-xs">Image preview</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-2">
          <Button type="submit" disabled={loading} size="lg" id="submit-product-btn">
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
            ) : (
              mode === 'create' ? 'Create Product' : 'Update Product'
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/admin/products')}
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </div>
    </form>
  )
}
