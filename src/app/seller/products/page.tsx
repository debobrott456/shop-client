'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function SellerProductsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!user) { router.replace('/login'); return; }
    if (user.role === 'customer') router.replace('/dashboard');
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['seller-products', page],
    queryFn: () => api.get('/products/seller/mine', { params: { page, limit: 10 } }).then((r) => r.data),
    enabled: !!user,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.put(`/products/${id}`, { isActive }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['seller-products'] }); toast.success('Updated'); },
    onError: () => toast.error('Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['seller-products'] }); toast.success('Product removed'); },
    onError: () => toast.error('Failed to delete'),
  });

  if (!user || isLoading) return <PageSpinner />;

  const products = data?.products || [];
  const pagination = data?.pagination;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Products</h1>
        <Link href="/seller/products/new"><Button><Plus size={16} /> Add Product</Button></Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">No products yet</td></tr>
            ) : products.map((p: any) => (
              <tr key={p._id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                      {p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">🛍</div>}
                    </div>
                    <span className="font-medium truncate max-w-[180px]">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize text-gray-500">{p.category}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(p.price)}</td>
                <td className="px-4 py-3">
                  <span className={p.stock === 0 ? 'text-red-600' : p.stock < 5 ? 'text-yellow-600' : 'text-green-700'}>{p.stock}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`/seller/products/${p._id}/edit`}><button className="text-indigo-500 hover:text-indigo-700"><Edit size={16} /></button></Link>
                    <button onClick={() => toggleMutation.mutate({ id: p._id, isActive: !p.isActive })} className="text-gray-400 hover:text-gray-600">
                      {p.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button onClick={() => { if (confirm('Delete this product?')) deleteMutation.mutate(p._id); }} className="text-red-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-center">
        <Pagination currentPage={page} totalPages={pagination?.totalPages || 1} onPageChange={setPage} />
      </div>
    </div>
  );
}
