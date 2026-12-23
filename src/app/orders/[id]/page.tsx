import { Suspense } from 'react';
import { OrderDetail } from './OrderDetail';

export default function OrderDetailPage() {
  return (
    <Suspense>
      <OrderDetail />
    </Suspense>
  );
}
