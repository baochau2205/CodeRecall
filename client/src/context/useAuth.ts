import { useContext } from 'react';
import { AuthContext } from './AuthContext';

// Custom hook (Buổi 8): component nào cũng gọi useAuth() để lấy user, login, logout
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải dùng bên trong <AuthProvider>');
  }
  return ctx;
}
