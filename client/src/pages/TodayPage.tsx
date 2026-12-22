import { Fragment, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { apiFetch } from '../api';
import { Status } from '../components/Status';
import { useApi } from '../hooks/useApi';
import type { ReviewItem, ReviewResult } from '../types';

export function TodayPage() {
  const { data, error, reload } = useApi<ReviewItem[]>('/review/today');
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);

  if (!data) return <Status error={error} onRetry={reload} />;

  if (data.length === 0) {
    return (
      <div className="card stack">
        <h1>🎉 Hôm nay không còn thẻ nào</h1>
        <Link to="/cards/new">Thêm thẻ mới</Link>
      </div>
    );
  }

  if (index >= data.length) {
    return (
      <div className="card stack">
        <h1>Xong lượt ôn!</h1>
        <p>
          Đúng {score}/{data.length} thẻ.
        </p>
        <Link to="/stats">Xem thống kê</Link>
      </div>
    );
  }

  return (
    <>
      <p className="muted">
        Thẻ {index + 1}/{data.length}
      </p>
      {/* key đổi theo thẻ → ô nhập và kết quả tự reset */}
      <Question
        key={data[index].card.id}
        item={data[index]}
        onNext={(correct) => {
          if (correct) setScore((s) => s + 1);
          setIndex((i) => i + 1);
        }}
      />
    </>
  );
}

function Question({ item, onNext }: { item: ReviewItem; onNext: (correct: boolean) => void }) {
  const { card } = item;
  const parts = card.code.split('___');
  const [answers, setAnswers] = useState<string[]>(() => card.answers.map(() => ''));
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      setResult(
        await apiFetch<ReviewResult>(`/review/${card.id}`, {
          method: 'POST',
          body: JSON.stringify({ answers }),
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <h2>
        {card.title} <small className="muted">{item.isNew ? 'Mới' : `Hộp ${item.box}`}</small>
      </h2>
      <pre>
        {parts.map((part, i) => (
          <Fragment key={i}>
            {part}
            {i < parts.length - 1 && (
              <input
                className={result ? (result.results[i] ? 'blank ok' : 'blank wrong') : 'blank'}
                value={answers[i]}
                onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))}
                readOnly={result !== null}
                size={Math.max(8, answers[i].length + 1)}
                aria-label={`Chỗ trống ${i + 1}`}
                autoFocus={i === 0}
                autoCapitalize="off"
                autoComplete="off"
                spellCheck={false}
              />
            )}
          </Fragment>
        ))}
      </pre>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {result ? (
        <>
          <p className={result.correct ? 'ok-text' : 'error'} role="status">
            {result.correct ? 'Đúng!' : `Sai. Đáp án: ${result.correctAnswers.join(' , ')}`} +
            {result.xp} XP
          </p>
          {result.explanation && <p>{result.explanation}</p>}
          <p className="muted">
            Ôn lại ngày {result.dueDate} (hộp {result.box})
          </p>
          {/* key khác nút Kiểm tra để Enter không bấm nhầm 2 lần */}
          <button key="next" type="button" autoFocus onClick={() => onNext(result.correct)}>
            Tiếp theo
          </button>
        </>
      ) : (
        <button key="check" type="submit" disabled={sending}>
          {sending ? 'Đang chấm...' : 'Kiểm tra'}
        </button>
      )}
    </form>
  );
}
