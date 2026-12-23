import { Store } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-lg mb-2">
              <Store size={20} />
              ShopHive
            </div>
            <p className="text-sm">The small-business marketplace for buyers and sellers.</p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-3">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/products" className="hover:text-white">All Products</Link></li>
              <li><Link href="/products?category=electronics" className="hover:text-white">Electronics</Link></li>
              <li><Link href="/products?category=clothing" className="hover:text-white">Clothing</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium mb-3">Account</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/login" className="hover:text-white">Login</Link></li>
              <li><Link href="/register" className="hover:text-white">Register</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
            </ul>
          </div>
        </div>
        <p className="text-center text-xs mt-8 border-t border-gray-800 pt-6">
          © {new Date().getFullYear()} ShopHive. Built for the hiring task.
        </p>
      </div>
    </footer>
  );
}
