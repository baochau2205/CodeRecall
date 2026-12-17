# CodeRecall

Ứng dụng ôn code bằng câu hỏi điền chỗ trống, có lịch ôn ngắt quãng (hộp 0–5), mục "Hôm nay", thống kê chuỗi ngày học và XP.

**Công nghệ:** React + TypeScript (Vite), Node.js + Express, PostgreSQL

🚧 Đang xây dựng

## Chạy server

```bash
cd server
npm install
cp .env.example .env        # điền mật khẩu PostgreSQL
psql -U postgres -d coderecall_db -f db/init.sql
psql -U postgres -d coderecall_db -f db/seed.sql
npm run dev
```

## API (v1)

| Method | URL | Mô tả |
|---|---|---|
| GET | `/api/v1/health` | Kiểm tra server + database |
| GET | `/api/v1/cards` | Danh sách thẻ (lọc `?session=1`) |
| GET | `/api/v1/cards/:id` | Lấy 1 thẻ |
| POST | `/api/v1/cards` | Tạo thẻ |
| PUT | `/api/v1/cards/:id` | Sửa thẻ |
| DELETE | `/api/v1/cards/:id` | Xoá thẻ |

Body của thẻ: `{ "title", "session" (1–28), "code" (có ___), "answers": [...], "explanation" }` — số `___` phải bằng số đáp án.

## Test

Tạo database `coderecall_test_db`, thêm `TEST_DATABASE_URL` vào `.env`, rồi:

```bash
npm test
```
