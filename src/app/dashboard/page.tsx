'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { ShoppingBag, Package } from 'lucide-react';
import Link from 'next/link';

export default function CustomerDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.replace('/login?redirect=/dashboard'); return; }
    if (user.role === 'seller') { router.replace('/seller/dashboard'); return; }
    if (user.role === 'admin') { router.replace('/admin/dashboard'); return; }
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.get('/orders/my').then((r) => r.data),
    enabled: !!user,
  });

  if (!user || isLoading) return <PageSpinner />;

  const orders = data?.orders || [];
  const totalSpent = orders.filter((o: any) => ['paid','approved','shipped','completed'].includes(o.status)).reduce((s: number, o: any) => s + o.total, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user.name.split(' ')[0]}!</h1>
          <p className="text-gray-500 text-sm mt-1">Your customer dashboard</p>
        </div>
        <Link href="/products"><Button><ShoppingBag size={16} /> Shop</Button></Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: orders.length },
          { label: 'Total Spent', value: formatPrice(totalSpent) },
          { label: 'Completed', value: orders.filter((o: any) => o.status === 'completed').length },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5 text-center">
            <p className="text-2xl font-bold text-indigo-600">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <h2 className="text-lg font-bold mb-4">Your Orders</h2>
      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Start shopping to see your orders here."
          icon={<Package size={40} />}
          action={<Link href="/products"><Button>Browse Products</Button></Link>}
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order: any) => (
            <Link key={order._id} href={`/orders/${order._id}`}>
              <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.createdAt)} · {order.items.length} item(s)</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatPrice(order.total)}</p>
                    <Badge className={`mt-1 ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</Badge>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
