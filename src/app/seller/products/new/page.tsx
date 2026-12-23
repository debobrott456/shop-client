'use client';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { ProductForm, ProductFormData } from '@/components/products/ProductForm';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function NewProductPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) router.replace('/login');
    else if (user.role === 'customer') router.replace('/dashboard');
  }, [user, router]);

  const handleSubmit = async (data: ProductFormData) => {
    setLoading(true);
    try {
      const images = data.images ? data.images.split('\n').map((s) => s.trim()).filter(Boolean) : [];
      await api.post('/products', { ...data, images });
      toast.success('Product created!');
      router.push('/seller/products');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Add New Product</h1>
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <ProductForm onSubmit={handleSubmit} loading={loading} submitLabel="Create Product" />
      </div>
    </div>
  );
}
