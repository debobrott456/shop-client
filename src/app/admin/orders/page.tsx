'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';
import toast from 'react-hot-toast';

export default function AdminOrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!user) { router.replace('/login'); return; }
    if (user.role !== 'admin') router.replace('/');
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, statusFilter],
    queryFn: () => api.get('/admin/orders', { params: { page, limit: 15, status: statusFilter || undefined } }).then((r) => r.data),
    enabled: user?.role === 'admin',
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/orders/${id}/status`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-orders'] }); toast.success('Order updated'); },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed'),
  });

  if (!user || isLoading) return <PageSpinner />;

  const orders = data?.orders || [];
  const pagination = data?.pagination;
  const allStatuses = ['pending','paid','approved','shipped','completed','cancelled'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">All Orders</h1>
        <Select
          options={[{ value: '', label: 'All statuses' }, ...allStatuses.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))]}
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="w-44"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Order', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Actions'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No orders found</td></tr>
            ) : orders.map((order: any) => (
              <tr key={order._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                <td className="px-4 py-3">{order.customer?.name}<br /><span className="text-xs text-gray-400">{order.customer?.email}</span></td>
                <td className="px-4 py-3 text-gray-500">{order.items?.length}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(order.total)}</td>
                <td className="px-4 py-3"><Badge className={ORDER_STATUS_COLORS[order.status]}>{order.status}</Badge></td>
                <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(order.createdAt)}</td>
                <td className="px-4 py-3">
                  {order.status === 'pending' && (
                    <Button size="sm" variant="danger" onClick={() => updateMutation.mutate({ id: order._id, status: 'cancelled' })}>
                      Cancel
                    </Button>
                  )}
                  {order.status === 'paid' && (
                    <Button size="sm" onClick={() => updateMutation.mutate({ id: order._id, status: 'approved' })}>
                      Approve
                    </Button>
                  )}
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
