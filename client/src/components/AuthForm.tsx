import { useState, type FormEvent, type ReactNode } from 'react';

interface AuthFormProps {
  title: string;
  submitLabel: string;
  askConfirm?: boolean; // trang đăng ký hỏi nhập lại mật khẩu
  onSubmit: (email: string, password: string) => Promise<void>;
  footer: ReactNode;
}

// Form dùng chung cho Đăng nhập và Đăng ký (controlled inputs — Buổi 19)
export function AuthForm({ title, submitLabel, askConfirm = false, onSubmit, footer }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (askConfirm && password !== confirm) {
      setError('Mật khẩu nhập lại không khớp');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-form" onSubmit={handleSubmit}>
        <h1 className="logo">
          Code<span>Recall</span>
        </h1>
        <h2>{title}</h2>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label>
          Mật khẩu
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={askConfirm ? 'new-password' : 'current-password'}
            minLength={6}
            required
          />
        </label>

        {askConfirm && (
          <label>
            Nhập lại mật khẩu
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Đang xử lý...' : submitLabel}
        </button>

        <p className="switch">{footer}</p>
      </form>
    </div>
  );
}
