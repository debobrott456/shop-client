'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Package, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

const links = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { href: '/admin/users', label: 'Users', icon: <Users size={18} /> },
  { href: '/admin/orders', label: 'Orders', icon: <ShoppingBag size={18} /> },
  { href: '/admin/products', label: 'Products', icon: <Package size={18} /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-[80vh]">
      <aside className="w-56 shrink-0 bg-gray-900 text-gray-200 hidden md:flex flex-col py-6">
        <p className="px-5 text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4">Admin</p>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              'flex items-center gap-3 px-5 py-2.5 text-sm transition-colors',
              pathname === l.href ? 'bg-indigo-600 text-white' : 'hover:bg-gray-800'
            )}
          >
            {l.icon} {l.label}
          </Link>
        ))}
      </aside>
      <div className="flex-1 overflow-x-hidden">{children}</div>
    </div>
  );
}
