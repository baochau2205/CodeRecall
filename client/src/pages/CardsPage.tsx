import { useState } from 'react';
import { Link } from 'react-router';
import { apiFetch } from '../api';
import { Status } from '../components/Status';
import { useApi } from '../hooks/useApi';
import type { Card } from '../types';

export function CardsPage() {
  const [session, setSession] = useState('');
  const { data, error, reload } = useApi<Card[]>(session ? `/cards?session=${session}` : '/cards');
  const [actionError, setActionError] = useState('');

  async function handleDelete(card: Card) {
    if (!window.confirm(`Xoá thẻ "${card.title}"?`)) return;
    setActionError('');
    try {
      await apiFetch(`/cards/${card.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <h1>Thẻ của tôi</h1>
        <Link to="/cards/new">+ Thêm thẻ</Link>
      </div>

      <label>
        Lọc theo buổi
        <select value={session} onChange={(e) => setSession(e.target.value)}>
          <option value="">Tất cả</option>
          {Array.from({ length: 28 }, (_, i) => (
            <option key={i} value={i + 1}>
              Buổi {i + 1}
            </option>
          ))}
        </select>
      </label>

      {actionError && (
        <p className="error" role="alert">
          {actionError}
        </p>
      )}
      {(!data || error) && <Status error={error} onRetry={reload} />}
      {data?.length === 0 && <p className="muted">Chưa có thẻ nào.</p>}

      {data?.map((card) => (
        <div className="card row" key={card.id}>
          <div>
            <strong>{card.title}</strong>
            <div className="muted">
              {card.session ? `Buổi ${card.session} · ` : ''}
              {card.answers.length} chỗ trống
            </div>
          </div>
          <div className="row">
            <Link to={`/cards/${card.id}/edit`}>Sửa</Link>
            <button type="button" className="secondary" onClick={() => handleDelete(card)}>
              Xoá
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
