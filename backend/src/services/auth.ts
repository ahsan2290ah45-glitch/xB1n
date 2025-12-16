import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbQuery, dbRun } from './database';
import { User, UserCreate, UserResponse } from '../models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateToken = (user: UserResponse): string => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      tier: user.tier
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

export const createUser = async (userData: UserCreate): Promise<UserResponse> => {
  const hashedPassword = await hashPassword(userData.password);
  
  const result = await dbRun(
    'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
    [userData.email, hashedPassword, userData.name]
  );

  const user = await dbQuery('SELECT * FROM users WHERE id = ?', [result.id]) as User[];
  
  const createdUser = user[0];
  const { password_hash, ...userResponse } = createdUser;
  
  return userResponse as UserResponse;
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const users = await dbQuery('SELECT * FROM users WHERE email = ?', [email]) as User[];
  return users.length > 0 ? users[0] : null;
};

export const findUserById = async (id: number): Promise<UserResponse | null> => {
  const users = await dbQuery('SELECT * FROM users WHERE id = ?', [id]) as User[];
  if (users.length === 0) return null;
  
  const { password_hash, ...userResponse } = users[0];
  return userResponse as UserResponse;
};

export const upgradeUserToPremium = async (userId: number): Promise<UserResponse> => {
  await dbRun('UPDATE users SET tier = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
    'premium',
    userId
  ]);
  
  const user = await findUserById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  
  return user;
};
