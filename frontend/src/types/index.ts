export interface User {
  id: number;
  email: string;
  name: string;
  tier: 'free' | 'premium';
  created_at?: string;
  updated_at?: string;
}

export interface Blog {
  id: number;
  title: string;
  content?: string;
  preview?: string;
  is_premium: boolean;
  created_at?: string;
  updated_at?: string;
  author: {
    id: number;
    name: string;
  };
}

export interface Comment {
  id: number;
  content: string;
  is_premium: boolean;
  created_at?: string;
  updated_at?: string;
  author: {
    id: number;
    name: string;
  };
}

export interface Transaction {
  id: number;
  amount_cents: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  payment_method: string;
  stripe_payment_intent_id?: string;
  created_at?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface CreateBlogData {
  title: string;
  content: string;
  is_premium: boolean;
}

export interface PaymentIntent {
  client_secret: string;
  amount: number;
  currency: string;
}
