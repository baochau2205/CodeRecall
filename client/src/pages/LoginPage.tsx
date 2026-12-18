import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../context/useAuth';

// Step 8 sẽ đổi onSwitch thành <Link to="/register"> của React Router
export function LoginPage({ onSwitch }: { onSwitch: () => void }) {
  const { login } = useAuth();

  return (
    <AuthForm
      title="Đăng nhập"
      submitLabel="Đăng nhập"
      onSubmit={login}
      footer={
        <>
          Chưa có tài khoản?{' '}
          <button type="button" className="link" onClick={onSwitch}>
            Đăng ký
          </button>
        </>
      }
    />
  );
}
