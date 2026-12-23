'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { CATEGORIES } from '@/lib/utils';

export function ProductFilters() {
  const router = useRouter();
  const sp = useSearchParams();

  const [search, setSearch] = useState(sp.get('search') || '');
  const [category, setCategory] = useState(sp.get('category') || '');
  const [minPrice, setMinPrice] = useState(sp.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(sp.get('maxPrice') || '');
  const [sort, setSort] = useState(sp.get('sort') || 'createdAt');
  const [order, setOrder] = useState(sp.get('order') || 'desc');

  const apply = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    params.set('sort', sort);
    params.set('order', order);
    params.set('page', '1');
    router.push(`/products?${params.toString()}`);
  };

  const reset = () => {
    setSearch(''); setCategory(''); setMinPrice(''); setMaxPrice('');
    setSort('createdAt'); setOrder('desc');
    router.push('/products');
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
      <h3 className="font-semibold text-gray-700">Filters</h3>
      <Input label="Search" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
      <Select
        label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        options={[{ value: '', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))]}
      />
      <div className="grid grid-cols-2 gap-2">
        <Input label="Min price" type="number" placeholder="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
        <Input label="Max price" type="number" placeholder="∞" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
      </div>
      <Select
        label="Sort by"
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        options={[
          { value: 'createdAt', label: 'Newest' },
          { value: 'price', label: 'Price' },
          { value: 'averageRating', label: 'Rating' },
          { value: 'name', label: 'Name' },
        ]}
      />
      <Select
        label="Order"
        value={order}
        onChange={(e) => setOrder(e.target.value)}
        options={[{ value: 'desc', label: 'Descending' }, { value: 'asc', label: 'Ascending' }]}
      />
      <div className="flex gap-2">
        <Button className="flex-1" onClick={apply}>Apply</Button>
        <Button variant="outline" onClick={reset}>Reset</Button>
      </div>
    </div>
  );
}
