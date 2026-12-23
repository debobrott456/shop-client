'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { Users, Package, ShoppingBag, DollarSign } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.replace('/login?redirect=/admin/dashboard'); return; }
    if (user.role !== 'admin') { router.replace('/'); return; }
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/stats').then((r) => r.data),
    enabled: user?.role === 'admin',
  });

  if (!user || isLoading) return <PageSpinner />;

  const { stats, monthlyRevenue = [], recentOrders = [] } = data || {};

  const chartData = monthlyRevenue.map((m: any) => ({
    name: `${MONTHS[m._id.month - 1]} ${m._id.year}`,
    revenue: Math.round(m.revenue * 100) / 100,
    orders: m.count,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: stats?.totalUsers, icon: <Users size={22} className="text-blue-500" /> },
          { label: 'Products', value: stats?.totalProducts, icon: <Package size={22} className="text-indigo-500" /> },
          { label: 'Orders', value: stats?.totalOrders, icon: <ShoppingBag size={22} className="text-purple-500" /> },
          { label: 'Revenue', value: formatPrice(stats?.totalRevenue || 0), icon: <DollarSign size={22} className="text-green-500" /> },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">{s.icon}<span className="text-sm text-gray-500">{s.label}</span></div>
            <p className="text-2xl font-bold">{s.value ?? '—'}</p>
          </div>
        ))}
      </div>

      {/* Sub-stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Customers', value: stats?.totalCustomers },
          { label: 'Sellers', value: stats?.totalSellers },
          { label: 'Paid Orders', value: stats?.paidOrders },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className="text-xl font-bold text-indigo-600">{s.value ?? '—'}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
          <h2 className="font-semibold mb-4">Revenue (last 6 months)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => v != null ? formatPrice(Number(v)) : ''} />
              <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent orders */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b flex items-center justify-between">
          <h2 className="font-semibold">Recent Orders</h2>
          <a href="/admin/orders" className="text-sm text-indigo-600 hover:underline">View all</a>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Order', 'Customer', 'Total', 'Status', 'Date'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {recentOrders.map((order: any) => (
              <tr key={order._id}>
                <td className="px-4 py-3 font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                <td className="px-4 py-3">{order.customer?.name}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(order.total)}</td>
                <td className="px-4 py-3"><Badge className={ORDER_STATUS_COLORS[order.status]}>{order.status}</Badge></td>
                <td className="px-4 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
