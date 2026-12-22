import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { apiFetch } from '../api';
import { Status } from '../components/Status';
import { useApi } from '../hooks/useApi';
import type { Card } from '../types';

// Dùng chung cho Thêm thẻ (/cards/new) và Sửa thẻ (/cards/:id/edit)
export function CardFormPage() {
  const { id } = useParams();
  return id ? <EditCard id={id} /> : <CardForm />;
}

function EditCard({ id }: { id: string }) {
  const { data, error, reload } = useApi<Card>(`/cards/${id}`);
  if (!data) return <Status error={error} onRetry={reload} />;
  return <CardForm key={data.id} card={data} />;
}

function CardForm({ card }: { card?: Card }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState(card?.title ?? '');
  const [session, setSession] = useState(card?.session?.toString() ?? '');
  const [code, setCode] = useState(card?.code ?? '');
  const [answers, setAnswers] = useState(card?.answers.join('\n') ?? '');
  const [explanation, setExplanation] = useState(card?.explanation ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const body = {
      title,
      session: session ? Number(session) : null,
      code,
      answers: answers.split('\n').map((a) => a.trim()).filter(Boolean),
      explanation: explanation || null,
    };
    try {
      await apiFetch(card ? `/cards/${card.id}` : '/cards', {
        method: card ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });
      navigate('/cards');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
      setSaving(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <h1>{card ? 'Sửa thẻ' : 'Thêm thẻ'}</h1>
      <label>
        Tiêu đề
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
      </label>
      <label>
        Buổi (1–28, có thể bỏ trống)
        <input type="number" min={1} max={28} value={session} onChange={(e) => setSession(e.target.value)} />
      </label>
      <label>
        Code (dùng ___ cho mỗi chỗ trống)
        <textarea rows={8} value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} required />
      </label>
      <label>
        Đáp án (mỗi dòng 1 đáp án, theo thứ tự)
        <textarea rows={3} value={answers} onChange={(e) => setAnswers(e.target.value)} spellCheck={false} required />
      </label>
      <label>
        Giải thích
        <textarea rows={3} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="row">
        <Link to="/cards">Huỷ</Link>
        <button type="submit" disabled={saving}>
          {saving ? 'Đang lưu...' : 'Lưu thẻ'}
        </button>
      </div>
    </form>
  );
}
