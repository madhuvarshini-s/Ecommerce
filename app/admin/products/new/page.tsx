import { ProductForm } from '@/components/admin/ProductForm'

export default function NewProductPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Add New Product</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Fill in the details below</p>
      </div>
      <ProductForm mode="create" />
    </div>
  )
}
