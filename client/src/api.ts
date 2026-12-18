import type { ApiResponse } from './types';

// Địa chỉ API lấy từ file .env (Buổi 20). Không có thì dùng server ở máy mình
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1';

const TOKEN_KEY = 'coderecall_token';

// Lưu token trong localStorage để F5 không bị đăng xuất
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

// Lỗi từ API, giữ lại mã HTTP (vd. 401 để biết cần đăng nhập lại)
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Gọi API: tự gắn token, tự đổi JSON, lỗi thì throw ApiError (Buổi 19)
// Dùng: const cards = await apiFetch<Card[]>('/cards');
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { ...headers, ...(options.headers as Record<string, string>) },
    });
  } catch {
    // fetch chỉ throw khi không kết nối được (server tắt, sai địa chỉ...)
    throw new ApiError(0, 'Không kết nối được server');
  }

  let body: ApiResponse<T>;
  try {
    body = await res.json();
  } catch {
    throw new ApiError(res.status, 'Server trả về dữ liệu không hợp lệ');
  }

  if (!res.ok || !body.success) {
    throw new ApiError(res.status, body.error ?? 'Có lỗi xảy ra');
  }
  return body.data as T;
}
