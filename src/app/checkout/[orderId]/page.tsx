'use client';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import api from '@/lib/axios';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';
import { CheckCircle } from 'lucide-react';

type CheckoutOrder = {
  status: string;
  items: { _id: string; name: string; quantity: number; price: number }[];
  tax: number;
  total: number;
};

type OrderResponse = { order?: CheckoutOrder };

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = error.response;
    if (typeof response === 'object' && response !== null && 'data' in response) {
      const data = response.data;
      if (
        typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof data.message === 'string'
      ) {
        return data.message;
      }
    }
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function CheckoutForm({ orderId, total }: { orderId: string; total: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const clearCart = useCartStore((s) => s.clearCart);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        toast.error(error.message || 'Payment failed');
        setLoading(false);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        // Server-side confirmation
        await api.post(`/payments/confirm/${orderId}`);
        clearCart();
        router.push(`/orders/${orderId}?success=1`);
      }
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Payment error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <div className="border-t pt-4">
        <div className="flex justify-between font-bold text-lg mb-4">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
        <Button type="submit" className="w-full" size="lg" loading={loading} disabled={!stripe}>
          Pay {formatPrice(total)}
        </Button>
      </div>
      <p className="text-xs text-center text-gray-400">
        Test card: 4242 4242 4242 4242 · Any future date · Any CVC
      </p>
    </form>
  );
}

export default function CheckoutPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentInitError, setPaymentInitError] = useState<string | null>(null);
  const [initAttempt, setInitAttempt] = useState(0);

  const { data, isLoading } = useQuery<OrderResponse>({
    queryKey: ['order', orderId],
    queryFn: () => api.get(`/orders/${orderId}`).then((r) => r.data),
  });

  useEffect(() => {
    if (data?.order?.status === 'pending') {
      let active = true;
      api.post('/payments/create-intent', { orderId }).then((r) => {
        if (active) setClientSecret(r.data.clientSecret);
      }).catch((err: unknown) => {
        if (active) {
          setPaymentInitError(getErrorMessage(err, 'Could not initialize payment'));
        }
      });
      return () => {
        active = false;
      };
    }
  }, [data, orderId, initAttempt]);

  if (isLoading) return <PageSpinner />;

  const order = data?.order;
  if (!order) return <div className="text-center py-16 text-gray-500">Order not found</div>;

  if (order.status !== 'pending') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold">Already paid</h2>
        <p className="text-gray-500 mt-1">This order has already been processed.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      {/* Order summary */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2">
        {order.items.map((item) => (
          <div key={item._id} className="flex justify-between text-sm">
            <span>{item.name} × {item.quantity}</span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="border-t pt-2 flex justify-between text-sm">
          <span>Tax</span><span>{formatPrice(order.tax)}</span>
        </div>
      </div>

      {clientSecret ? (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm orderId={orderId} total={order.total} />
          </Elements>
        </div>
      ) : paymentInitError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
          <p className="text-sm text-red-700">{paymentInitError}</p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => {
              setPaymentInitError(null);
              setInitAttempt((attempt) => attempt + 1);
            }}
          >
            Retry payment setup
          </Button>
        </div>
      ) : (
        <PageSpinner />
      )}
    </div>
  );
}
