export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'seller' | 'admin';
  avatar?: string;
  isBlocked?: boolean;
  createdAt?: string;
}

export interface Product {
  _id: string;
  seller: { _id: string; name: string; email?: string };
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images: string[];
  isActive: boolean;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
}

export interface OrderItem {
  product: { _id: string; name: string; images: string[] } | string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  _id: string;
  customer: { _id: string; name: string; email: string } | string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  shippingAddress: {
    fullName: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  status: 'pending' | 'paid' | 'approved' | 'shipped' | 'completed' | 'cancelled';
  stripePaymentIntentId?: string;
  stripeStatus?: string;
  paidAt?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  product: string;
  customer: { _id: string; name: string; avatar?: string };
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit?: number;
  totalPages: number;
}
