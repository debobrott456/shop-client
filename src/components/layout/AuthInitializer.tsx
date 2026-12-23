'use client';
import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';

/**
 * Runs once on mount. Calls GET /auth/me to rehydrate the user from the
 * httpOnly cookie (e.g. after a hard reload). If the cookie is missing or
 * expired the server returns 401 and we just clear the local store — no
 * redirect, because this runs on every page including public ones.
 */
export function AuthInitializer() {
  const { user, setUser, logout } = useAuthStore();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    api.get('/auth/me').then((res) => {
      setUser(res.data.user);
    }).catch(() => {
      // Cookie missing or expired — clear stale local state
      logout();
    });
  }, [setUser, logout]);

  return null;
}
