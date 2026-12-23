'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export function useRequireAuth(requiredRole?: 'customer' | 'seller' | 'admin') {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      const redirect = encodeURIComponent(window.location.pathname);
      router.replace(`/login?redirect=${redirect}`);
      return;
    }
    if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
      router.replace('/');
    }
  }, [user, requiredRole, router]);

  return { user };
}
