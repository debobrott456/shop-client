'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { CATEGORIES } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.string().refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'Price must be ≥ 0'),
  category: z.string().min(1, 'Category required'),
  stock: z.string().refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'Stock must be ≥ 0'),
  images: z.string().optional(),
});

type RawFormData = z.infer<typeof schema>;

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images?: string;
}

interface Props {
  defaultValues?: Partial<ProductFormData>;
  onSubmit: (data: ProductFormData) => void;
  loading?: boolean;
  submitLabel?: string;
}

export function ProductForm({ defaultValues, onSubmit, loading, submitLabel = 'Save Product' }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<RawFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: 'other',
      stock: '0',
      ...defaultValues ? {
        ...defaultValues,
        price: defaultValues.price !== undefined ? String(defaultValues.price) : undefined,
        stock: defaultValues.stock !== undefined ? String(defaultValues.stock) : '0',
      } : {},
    },
  });

  const handleFormSubmit = (raw: RawFormData) => {
    onSubmit({
      name: raw.name,
      description: raw.description,
      price: Number(raw.price),
      category: raw.category,
      stock: Number(raw.stock),
      images: raw.images,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      <Input label="Product name" error={errors.name?.message} {...register('name')} />
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Description</label>
        <textarea
          rows={4}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          {...register('description')}
        />
        {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Price ($)" type="number" step="0.01" error={errors.price?.message} {...register('price')} />
        <Input label="Stock" type="number" error={errors.stock?.message} {...register('stock')} />
      </div>
      <Select
        label="Category"
        error={errors.category?.message}
        options={CATEGORIES.map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))}
        {...register('category')}
      />
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Image URLs <span className="text-gray-400 font-normal">(one per line)</span></label>
        <textarea
          rows={3}
          placeholder="https://example.com/image.jpg"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          {...register('images')}
        />
      </div>
      <Button type="submit" loading={loading} className="w-full">{submitLabel}</Button>
    </form>
  );
}
