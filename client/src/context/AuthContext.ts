import { createContext } from 'react';
import type { User } from '../types';

// Những gì mọi component lấy được từ useAuth() (Buổi 5, 19)
export interface AuthContextValue {
  user: User | null;
  loading: boolean; // true khi đang kiểm tra token lúc mở app
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
