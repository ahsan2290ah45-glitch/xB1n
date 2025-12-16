export interface User {
  id: string;
  email: string;
  username: string;
  tier: 'FREE' | 'PREMIUM';
  createdAt: string;
}

export interface Blog {
  id: string;
  title: string;
  content: string;
  isPremium: boolean;
  preview?: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    username: string;
  };
  comments?: Comment[];
  _count?: {
    comments: number;
  };
  isLocked?: boolean;
  contentPreview?: boolean;
}

export interface Comment {
  id: string;
  content: string;
  isPremium: boolean;
  createdAt: string;
  updatedAt: string;
  blogId: string;
  author: {
    id: string;
    username: string;
  };
}

export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  stripeId?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface PremiumTier {
  id: string;
  name: string;
  price: number;
  currency: string;
  durationDays: number;
  features: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export interface SubscriptionStatus {
  tier: string;
  isPremium: boolean;
  hasActiveSubscription: boolean;
  recentTransactions: Transaction[];
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
  errors?: any[];
}
