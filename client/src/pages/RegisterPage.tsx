import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../context/useAuth';

export function RegisterPage({ onSwitch }: { onSwitch: () => void }) {
  const { register } = useAuth();

  return (
    <AuthForm
      title="Tạo tài khoản"
      submitLabel="Đăng ký"
      askConfirm
      onSubmit={register}
      footer={
        <>
          Đã có tài khoản?{' '}
          <button type="button" className="link" onClick={onSwitch}>
            Đăng nhập
          </button>
        </>
      }
    />
  );
}
