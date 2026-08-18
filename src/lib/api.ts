const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://local-service-finder-backend.vercel.app/api';

export function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = getAuthHeaders();
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  const json = await res.json();
  if (!res.ok || !json.success) {
    const errorMsg = json.error?.message || json.message || 'API request failed';
    throw new Error(errorMsg);
  }

  return json.data;
}

export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  role: 'BUYER' | 'PROVIDER' | 'ADMIN';
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  users: {
    buyers: number;
    providers: number;
    admins: number;
    total: number;
  };
  providers: {
    totalProfiles: number;
    pendingVerifications: number;
  };
  inquiries: Record<string, number>;
}

export interface VerificationProvider {
  id: string;
  userId: string;
  businessName: string;
  description: string;
  city: string;
  area: string;
  whatsapp?: string | null;
  verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
  };
  categories?: { category: { id: string; name: string; icon: string } }[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}
