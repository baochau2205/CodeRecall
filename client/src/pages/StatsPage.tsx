import { Status } from '../components/Status';
import { useApi } from '../hooks/useApi';
import type { Stats } from '../types';

export function StatsPage() {
  const { data, error, reload } = useApi<Stats>('/stats');
  if (!data) return <Status error={error} onRetry={reload} />;

  const items = [
    [data.dueToday, 'thẻ cần ôn hôm nay'],
    [`🔥 ${data.streak}`, `ngày liên tiếp (dài nhất ${data.bestStreak})`],
    [`${data.xp} XP`, `Level ${data.level}`],
    [`${data.correctRate}%`, `đúng / ${data.totalReviews} lượt trả lời`],
    [data.reviewsToday, 'lượt ôn hôm nay'],
    [data.totalCards, `thẻ (${data.newCards} thẻ mới)`],
  ];
  const max = Math.max(1, ...data.boxes);

  return (
    <div className="stack">
      <h1>Thống kê</h1>
      <div className="stat-grid">
        {items.map(([value, label]) => (
          <div className="card stat" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="card stack">
        <h2>Số thẻ theo hộp</h2>
        {data.boxes.map((n, box) => (
          <div className="bar-row" key={box}>
            <span>Hộp {box}</span>
            <meter min={0} max={max} value={n} aria-label={`Hộp ${box}`} />
            <span>{n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
