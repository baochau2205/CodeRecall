import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router';
import { Layout } from './components/Layout';
import { useAuth } from './context/useAuth';
import { CardFormPage } from './pages/CardFormPage';
import { CardsPage } from './pages/CardsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StatsPage } from './pages/StatsPage';
import { TodayPage } from './pages/TodayPage';

// Trang đăng nhập / đăng ký: đã đăng nhập rồi thì về trang chủ
function Guest({ page }: { page: 'login' | 'register' }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (user) return <Navigate to="/" replace />;

  return page === 'login' ? (
    <LoginPage onSwitch={() => navigate('/register')} />
  ) : (
    <RegisterPage onSwitch={() => navigate('/login')} />
  );
}

function App() {
  const { loading } = useAuth();
  if (loading) return <p className="center muted">Đang tải...</p>;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Guest page="login" />} />
        <Route path="/register" element={<Guest page="register" />} />
        <Route element={<Layout />}>
          <Route index element={<TodayPage />} />
          <Route path="cards" element={<CardsPage />} />
          <Route path="cards/new" element={<CardFormPage />} />
          <Route path="cards/:id/edit" element={<CardFormPage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="*" element={<h1>Không tìm thấy trang</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
