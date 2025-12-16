export interface User {
  id?: number;
  email: string;
  password_hash: string;
  name: string;
  tier: 'free' | 'premium';
  created_at?: string;
  updated_at?: string;
}

export interface UserCreate extends Omit<User, 'id' | 'password_hash' | 'tier'> {
  password: string;
}

export interface UserResponse extends Omit<User, 'password_hash'> {}
