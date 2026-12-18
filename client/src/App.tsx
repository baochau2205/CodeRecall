import { useState } from 'react';
import { useAuth } from './context/useAuth';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// Step 7 chưa có React Router: dùng state để đổi giữa Đăng nhập / Đăng ký.
// Step 8 sẽ thay bằng <Routes> và <RequireAuth>
function App() {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  if (loading) {
    return <p className="center muted">Đang tải...</p>;
  }

  if (user) {
    return <HomePage />;
  }

  return mode === 'login' ? (
    <LoginPage onSwitch={() => setMode('register')} />
  ) : (
    <RegisterPage onSwitch={() => setMode('login')} />
  );
}

export default App;
