import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // sends the httpOnly cookie on every request
});

// Only redirect to login on 401 when NOT already on an auth page
// and NOT calling /auth/* endpoints (login itself returns 401 on bad creds)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthEndpoint = err.config?.url?.startsWith('/auth');
    const is401 = err.response?.status === 401;

    if (is401 && !isAuthEndpoint && typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      const isAlreadyOnAuth = currentPath === '/login' || currentPath === '/register';
      if (!isAlreadyOnAuth) {
        window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
      }
    }
    return Promise.reject(err);
  }
);

export default api;
