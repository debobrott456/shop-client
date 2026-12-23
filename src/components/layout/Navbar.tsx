'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, User, LogOut, Store, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import api from '@/lib/axios';
import toast from 'react-hot-toast';

export function Navbar() {
  const { user, logout } = useAuthStore();
  const itemCount = useCartStore((s) => s.itemCount());
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    logout();
    router.push('/');
    toast.success('Logged out');
    setMenuOpen(false);
  };

  const dashboardLink =
    user?.role === 'admin' ? '/admin/dashboard' :
    user?.role === 'seller' ? '/seller/dashboard' :
    '/dashboard';

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
            <Store size={24} />
            ShopHive
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/products" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">
              Products
            </Link>

            {user ? (
              <>
                <Link href={dashboardLink} className="flex items-center gap-1 text-sm text-gray-600 hover:text-indigo-600">
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <span className="text-sm text-gray-500">Hi, {user.name.split(' ')[0]}</span>
                <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-gray-600 hover:text-red-600">
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm text-gray-600 hover:text-indigo-600">Login</Link>
                <Link href="/register" className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-indigo-700">
                  Sign Up
                </Link>
              </>
            )}

            {user?.role !== 'seller' && user?.role !== 'admin' && (
              <Link href="/cart" className="relative">
                <ShoppingCart size={22} className="text-gray-600 hover:text-indigo-600" />
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 flex flex-col gap-3">
          <Link href="/products" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600">Products</Link>
          {user ? (
            <>
              <Link href={dashboardLink} onClick={() => setMenuOpen(false)} className="text-sm text-gray-600">Dashboard</Link>
              <button onClick={handleLogout} className="text-left text-sm text-red-600">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600">Login</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600">Sign Up</Link>
            </>
          )}
          {user?.role !== 'seller' && user?.role !== 'admin' && (
            <Link href="/cart" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600 flex items-center gap-1">
              <ShoppingCart size={16} /> Cart {itemCount > 0 && `(${itemCount})`}
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
