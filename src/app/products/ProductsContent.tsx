'use client';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductFilters } from '@/components/products/ProductFilters';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Product, Pagination as Pag } from '@/types';
import { useRouter } from 'next/navigation';
import { Package } from 'lucide-react';

export function ProductsContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const page = Number(sp.get('page') || 1);

  const params = Object.fromEntries(sp.entries());

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', params],
    queryFn: () => api.get('/products', { params }).then((r) => r.data),
  });

  const products: Product[] = data?.products || [];
  const pagination: Pag = data?.pagination;

  const setPage = (p: number) => {
    const next = new URLSearchParams(sp.toString());
    next.set('page', String(p));
    router.push(`/products?${next.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">All Products</h1>
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0">
          <ProductFilters />
        </aside>

        {/* Grid */}
        <div className="flex-1">
          {isLoading ? (
            <PageSpinner />
          ) : isError ? (
            <EmptyState title="Failed to load products" description="Please try again." />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Try adjusting your filters."
              icon={<Package size={48} />}
            />
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-4">{pagination?.total} products found</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              <div className="mt-8 flex justify-center">
                <Pagination
                  currentPage={pagination?.page || 1}
                  totalPages={pagination?.totalPages || 1}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
