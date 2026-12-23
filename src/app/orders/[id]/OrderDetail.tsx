'use client';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { CheckCircle, Package, Truck, XCircle } from 'lucide-react';
import Link from 'next/link';

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Package size={18} className="text-yellow-500" />,
  paid: <CheckCircle size={18} className="text-blue-500" />,
  approved: <CheckCircle size={18} className="text-indigo-500" />,
  shipped: <Truck size={18} className="text-purple-500" />,
  completed: <CheckCircle size={18} className="text-green-500" />,
  cancelled: <XCircle size={18} className="text-red-500" />,
};

export function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const isSuccess = sp.get('success') === '1';

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.get(`/orders/${id}`).then((r) => r.data),
  });

  if (isLoading) return <PageSpinner />;
  const order = data?.order;
  if (!order) return <div className="text-center py-16 text-gray-500">Order not found</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 mb-6">
          <CheckCircle size={24} className="text-green-500" />
          <div>
            <p className="font-semibold text-green-800">Payment successful!</p>
            <p className="text-sm text-green-700">Your order is confirmed and being processed.</p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h1>
        <Badge className={ORDER_STATUS_COLORS[order.status]}>{order.status}</Badge>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-3 mb-4">
          {statusIcons[order.status]}
          <div>
            <p className="font-semibold capitalize">{order.status}</p>
            <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        {order.paidAt && <p className="text-xs text-gray-500">Paid: {formatDate(order.paidAt)}</p>}
        {order.cancelReason && <p className="text-sm text-red-600 mt-1">Reason: {order.cancelReason}</p>}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
        <div className="px-5 py-4 border-b"><h2 className="font-semibold">Items</h2></div>
        {order.items.map((item: any) => (
          <div key={item._id} className="flex items-center gap-4 px-5 py-3 border-b last:border-0">
            <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
              {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">🛍</div>}
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{item.name}</p>
              <p className="text-xs text-gray-500">Qty: {item.quantity} × {formatPrice(item.price)}</p>
            </div>
            <span className="font-semibold text-sm">{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="px-5 py-3 bg-gray-50 space-y-1">
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
          <div className="flex justify-between font-bold pt-1 border-t"><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
      </div>

      {order.shippingAddress && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
          <h2 className="font-semibold mb-2">Shipping Address</h2>
          <div className="text-sm text-gray-600 space-y-0.5">
            <p>{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.street}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p>
            <p>{order.shippingAddress.country}</p>
          </div>
        </div>
      )}

      <Link href="/dashboard" className="text-indigo-600 text-sm hover:underline">← Back to Dashboard</Link>
    </div>
  );
}
