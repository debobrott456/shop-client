'use client';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { ProductForm, ProductFormData } from '@/components/products/ProductForm';
import { PageSpinner } from '@/components/ui/Spinner';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) router.replace('/login');
    else if (user.role === 'customer') router.replace('/dashboard');
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['product-edit', id],
    queryFn: () => api.get(`/products/${id}`).then((r) => r.data),
    enabled: !!user,
  });

  const product = data?.product;

  const handleSubmit = async (formData: ProductFormData) => {
    setLoading(true);
    try {
      const images = formData.images ? formData.images.split('\n').map((s) => s.trim()).filter(Boolean) : product?.images || [];
      await api.put(`/products/${id}`, { ...formData, images });
      qc.invalidateQueries({ queryKey: ['seller-products'] });
      toast.success('Product updated!');
      router.push('/seller/products');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) return <PageSpinner />;
  if (!product) return <div className="text-center py-16 text-gray-500">Product not found</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Edit Product</h1>
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <ProductForm
          defaultValues={{
            name: product.name,
            description: product.description,
            price: product.price,
            category: product.category,
            stock: product.stock,
            images: product.images.join('\n'),
          }}
          onSubmit={handleSubmit}
          loading={loading}
          submitLabel="Update Product"
        />
      </div>
    </div>
  );
}
