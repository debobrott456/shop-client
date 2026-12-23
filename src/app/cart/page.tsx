'use client';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Trash2, ShoppingCart, Plus, Minus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, total } = useCartStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({ fullName: '', street: '', city: '', state: '', zip: '', country: 'US' });

  const subtotal = total();
  const tax = Math.round(subtotal * 0.1 * 100) / 100;
  const orderTotal = Math.round((subtotal + tax) * 100) / 100;

  const handleCheckout = async () => {
    if (!user) { router.push('/login?redirect=/cart'); return; }

    const { fullName, street, city, state, zip, country } = address;
    if (!fullName || !street || !city || !state || !zip) {
      toast.error('Please fill in your shipping address'); return;
    }

    setLoading(true);
    try {
      const orderItems = items.map((i) => ({ product: i.product._id, quantity: i.quantity }));
      const { data } = await api.post('/orders', { items: orderItems, shippingAddress: address });
      router.push(`/checkout/${data.order._id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Your cart is empty"
          description="Browse products and add some items."
          icon={<ShoppingCart size={48} />}
          action={<Link href="/products"><Button>Browse Products</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-8">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product._id} className="bg-white border border-gray-200 rounded-xl p-4 flex gap-4">
              <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                {item.product.images[0] ? (
                  <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                ) : <div className="w-full h-full flex items-center justify-center text-2xl">🛍</div>}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{item.product.name}</h3>
                <p className="text-sm text-gray-500">{formatPrice(item.product.price)} each</p>
                <div className="flex items-center gap-2 mt-2">
                  <button onClick={() => updateQuantity(item.product._id, item.quantity - 1)} className="w-7 h-7 rounded border flex items-center justify-center hover:bg-gray-50">
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                    className="w-7 h-7 rounded border flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <span className="font-bold">{formatPrice(item.product.price * item.quantity)}</span>
                <button onClick={() => removeItem(item.product._id)} className="text-red-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {/* Shipping Address */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <h3 className="font-semibold mb-3">Shipping Address</h3>
            <div className="grid grid-cols-2 gap-3">
              {(['fullName', 'street', 'city', 'state', 'zip', 'country'] as const).map((f) => (
                <div key={f} className={f === 'street' || f === 'fullName' ? 'col-span-2' : ''}>
                  <label className="text-xs text-gray-500 capitalize">{f === 'fullName' ? 'Full Name' : f === 'zip' ? 'ZIP Code' : f.charAt(0).toUpperCase() + f.slice(1)}</label>
                  <input
                    value={address[f]}
                    onChange={(e) => setAddress((a) => ({ ...a, [f]: e.target.value }))}
                    className="mt-0.5 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 h-fit space-y-3">
          <h3 className="font-semibold text-lg">Order Summary</h3>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Tax (10%)</span><span>{formatPrice(tax)}</span></div>
          <div className="flex justify-between font-bold border-t pt-3"><span>Total</span><span>{formatPrice(orderTotal)}</span></div>
          <Button className="w-full" onClick={handleCheckout} loading={loading}>
            Proceed to Checkout
          </Button>
          <button onClick={clearCart} className="w-full text-sm text-gray-400 hover:text-red-500 py-1">Clear cart</button>
        </div>
      </div>
    </div>
  );
}
