import { useEffect, useState } from 'react';
import { ApiError, apiFetch } from '../api';
import { useAuth } from '../context/useAuth';
import type { Stats } from '../types';

// Trang tạm sau khi đăng nhập: gọi /stats để chắc chắn token chạy đúng.
// Step 8–10 sẽ thay bằng các trang Hôm nay, Thẻ, Thống kê
export function HomePage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    apiFetch<Stats>('/stats')
      .then((data) => {
        if (!ignore) setStats(data);
      })
      .catch((err: unknown) => {
        if (ignore) return;
        // Token hết hạn → đăng xuất để hiện lại trang đăng nhập
        if (err instanceof ApiError && err.status === 401) {
          logout();
        } else {
          setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
        }
      });
    return () => {
      ignore = true;
    };
  }, [logout]);

  return (
    <div className="home">
      <header className="topbar">
        <span className="logo">
          Code<span>Recall</span>
        </span>
        <button type="button" className="secondary" onClick={logout}>
          Đăng xuất
        </button>
      </header>

      <main>
        <h1>Xin chào, {user?.email}</h1>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {!stats && !error && <p className="muted">Đang tải...</p>}

        {stats && (
          <div className="stat-grid">
            <div className="card stat">
              <strong>{stats.dueToday}</strong>
              <span>thẻ cần ôn hôm nay</span>
            </div>
            <div className="card stat">
              <strong>🔥 {stats.streak}</strong>
              <span>ngày liên tiếp</span>
            </div>
            <div className="card stat">
              <strong>{stats.xp} XP</strong>
              <span>Level {stats.level}</span>
            </div>
            <div className="card stat">
              <strong>{stats.totalCards}</strong>
              <span>thẻ ({stats.newCards} thẻ mới)</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
