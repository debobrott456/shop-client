import { Suspense } from 'react';
import { ProductsContent } from './ProductsContent';

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-16"><div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
