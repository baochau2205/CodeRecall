import { Navigate, NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/useAuth';

// Khung chung cho các trang cần đăng nhập. Chưa đăng nhập thì chuyển về /login
export function Layout() {
  const { user, logout } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="topbar">
        <span className="logo">
          Code<span>Recall</span>
        </span>
        <nav>
          <NavLink to="/" end>
            Hôm nay
          </NavLink>
          <NavLink to="/cards">Thẻ</NavLink>
          <NavLink to="/stats">Thống kê</NavLink>
        </nav>
        <button type="button" className="secondary" onClick={logout} title={user.email}>
          Đăng xuất
        </button>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
