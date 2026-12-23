'use client';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { Star, ShoppingCart, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { Review } from '@/types';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();

  const { data: productData, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then((r) => r.data),
  });

  const { data: reviewData } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => api.get(`/reviews/${id}`).then((r) => r.data),
  });

  const product = productData?.product;
  const reviews: Review[] = reviewData?.reviews || [];

  if (isLoading) return <PageSpinner />;
  if (!product) return <div className="text-center py-16 text-gray-500">Product not found</div>;

  const handleAddToCart = () => {
    if (product.stock === 0) { toast.error('Out of stock'); return; }
    addItem(product, 1);
    toast.success('Added to cart');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden">
          {product.images[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-8xl">🛍</div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4">
          <Badge className="w-fit capitalize bg-indigo-100 text-indigo-700">{product.category}</Badge>
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="text-gray-500 text-sm">by {product.seller?.name}</p>

          <div className="flex items-center gap-2">
            {[1,2,3,4,5].map((s) => (
              <Star
                key={s}
                size={18}
                className={s <= Math.round(product.averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
              />
            ))}
            <span className="text-sm text-gray-500">
              {product.averageRating > 0 ? `${product.averageRating} (${product.reviewCount} reviews)` : 'No reviews yet'}
            </span>
          </div>

          <p className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</p>

          <p className="text-gray-600 leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-2 text-sm">
            <Package size={16} className={product.stock > 0 ? 'text-green-600' : 'text-red-600'} />
            <span className={product.stock > 0 ? 'text-green-700' : 'text-red-700'}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {(!user || user.role === 'customer') && (
            <Button size="lg" onClick={handleAddToCart} disabled={product.stock === 0} className="mt-2">
              <ShoppingCart size={18} /> Add to cart
            </Button>
          )}
          {!user && (
            <p className="text-xs text-gray-400">
              <button onClick={() => router.push('/login')} className="text-indigo-600 underline">Sign in</button> to track orders and reviews.
            </p>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-12">
        <h2 className="text-xl font-bold mb-6">Customer Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-gray-400 text-sm">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                    {r.customer.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{r.customer.name}</p>
                    <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                  </div>
                  <div className="ml-auto flex">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} size={14} className={s <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-700">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
