import { useCallback, useEffect, useState } from 'react';
import { ApiError, apiFetch } from '../api';
import { useAuth } from '../context/useAuth';

// GET dữ liệu khi mở trang: trả về data, error và hàm reload. Token hết hạn (401) thì đăng xuất
export function useApi<T>(path: string) {
  const { logout } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    apiFetch<T>(path)
      .then((result) => {
        if (ignore) return;
        setData(result);
        setError('');
      })
      .catch((err: unknown) => {
        if (ignore) return;
        if (err instanceof ApiError && err.status === 401) logout();
        else setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
      });
    return () => {
      ignore = true;
    };
  }, [path, version, logout]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}
