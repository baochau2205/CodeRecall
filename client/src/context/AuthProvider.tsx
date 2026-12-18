import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ApiError, apiFetch, getToken, setToken } from '../api';
import type { AuthData, User } from '../types';
import { AuthContext } from './AuthContext';

// Đăng nhập và đăng ký giống nhau: gọi API → lưu token → trả về user
async function requestAuth(path: string, email: string, password: string): Promise<User> {
  const data = await apiFetch<AuthData>(path, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data.user;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Có token cũ trong localStorage thì phải hỏi server xem còn hạn không
  const [loading, setLoading] = useState<boolean>(() => getToken() !== null);

  // Lúc mở app: token còn hạn → lấy user. Token hết hạn/sai (401) → xoá token
  // Server tắt thì giữ token lại, chỉ hiện trang đăng nhập
  useEffect(() => {
    if (!getToken()) return;

    let ignore = false; // tránh setState khi component đã unmount (Buổi 4)
    apiFetch<{ user: User }>('/auth/me')
      .then((data) => {
        if (!ignore) setUser(data.user);
      })
      .catch((err: unknown) => {
        if (!ignore && err instanceof ApiError && err.status === 401) setToken(null);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // useCallback giữ nguyên hàm giữa các lần render (Buổi 4),
  // để component nào để logout trong dependency của useEffect không bị chạy lại
  const login = useCallback(async (email: string, password: string) => {
    setUser(await requestAuth('/auth/login', email, password));
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    setUser(await requestAuth('/auth/register', email, password));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
