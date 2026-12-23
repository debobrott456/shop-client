'use client';
import Link from 'next/link';
import { Star, ShoppingCart } from 'lucide-react';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';

interface Props { product: Product }

export function ProductCard({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const { user } = useAuthStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock === 0) { toast.error('Out of stock'); return; }
    addItem(product, 1);
    toast.success('Added to cart');
  };

  return (
    <Link href={`/products/${product._id}`}>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow group">
        {/* Image */}
        <div className="aspect-square bg-gray-100 relative overflow-hidden">
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl">🛍</div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-white text-gray-700 text-xs font-medium px-2 py-1 rounded">Out of stock</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-indigo-500 font-medium capitalize mb-1">{product.category}</p>
          <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{product.seller?.name}</p>

          <div className="flex items-center gap-1 mt-1">
            <Star size={12} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-500">
              {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'No reviews'}
              {product.reviewCount > 0 && ` (${product.reviewCount})`}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="font-bold text-gray-900">{formatPrice(product.price)}</span>
            {(!user || user.role === 'customer') && (
              <Button size="sm" onClick={handleAddToCart} disabled={product.stock === 0}>
                <ShoppingCart size={14} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
