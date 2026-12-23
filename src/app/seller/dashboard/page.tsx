'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { Package, ShoppingBag, DollarSign, Plus } from 'lucide-react';
import Link from 'next/link';

export default function SellerDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.replace('/login?redirect=/seller/dashboard'); return; }
    if (user.role === 'customer') { router.replace('/dashboard'); return; }
    if (user.role === 'admin') { router.replace('/admin/dashboard'); return; }
  }, [user, router]);

  const { data: productsData } = useQuery({
    queryKey: ['seller-products'],
    queryFn: () => api.get('/products/seller/mine').then((r) => r.data),
    enabled: !!user,
  });

  const { data: ordersData } = useQuery({
    queryKey: ['seller-orders'],
    queryFn: () => api.get('/orders/seller/mine', { params: { limit: 5 } }).then((r) => r.data),
    enabled: !!user,
  });

  if (!user) return <PageSpinner />;

  const products = productsData?.products || [];
  const orders = ordersData?.orders || [];
  const totalRevenue = orders.filter((o: any) => ['paid','approved','shipped','completed'].includes(o.status)).reduce((s: number, o: any) => s + o.total, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Seller Dashboard</h1>
          <p className="text-gray-500 text-sm">Manage your products and orders</p>
        </div>
        <Link href="/seller/products/new"><Button><Plus size={16} /> Add Product</Button></Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Products', value: productsData?.pagination?.total || products.length, icon: <Package size={20} className="text-indigo-500" /> },
          { label: 'Total Orders', value: ordersData?.pagination?.total || orders.length, icon: <ShoppingBag size={20} className="text-blue-500" /> },
          { label: 'Revenue', value: formatPrice(totalRevenue), icon: <DollarSign size={20} className="text-green-500" /> },
          { label: 'Active', value: products.filter((p: any) => p.isActive).length, icon: <Package size={20} className="text-purple-500" /> },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">{s.icon}<span className="text-sm text-gray-500">{s.label}</span></div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Products */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Your Products</h2>
            <Link href="/seller/products" className="text-sm text-indigo-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {products.slice(0, 5).map((p: any) => (
              <div key={p._id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                  {p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">🛍</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{p.name}</p>
                  <p className="text-xs text-gray-500">{formatPrice(p.price)} · Stock: {p.stock}</p>
                </div>
                <Link href={`/seller/products/${p._id}/edit`} className="text-xs text-indigo-600 hover:underline">Edit</Link>
              </div>
            ))}
            {products.length === 0 && <p className="text-sm text-gray-400 py-4 text-center">No products yet. <Link href="/seller/products/new" className="text-indigo-600">Add one</Link></p>}
          </div>
        </div>

        {/* Orders */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Recent Orders</h2>
            <Link href="/seller/orders" className="text-sm text-indigo-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 5).map((order: any) => (
              <div key={order._id} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-500">{order.customer?.name} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">{formatPrice(order.total)}</p>
                    <Badge className={`mt-1 ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</Badge>
                  </div>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-sm text-gray-400 py-4 text-center">No orders yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
