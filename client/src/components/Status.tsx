// Hiện lỗi (có nút thử lại) hoặc "Đang tải..."
export function Status({ error, onRetry }: { error: string; onRetry: () => void }) {
  if (!error) return <p className="muted">Đang tải...</p>;
  return (
    <div className="card stack" role="alert">
      <p className="error">{error}</p>
      <button type="button" onClick={onRetry}>
        Thử lại
      </button>
    </div>
  );
}
