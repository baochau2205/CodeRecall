# CodeRecall

Ứng dụng ôn code bằng câu hỏi điền chỗ trống, có lịch ôn ngắt quãng (hộp 0–5), mục "Hôm nay", thống kê chuỗi ngày học và XP.

**Công nghệ:** React + TypeScript (Vite), Node.js + Express, PostgreSQL, JWT + bcrypt, Jest + Supertest

## Tính năng

- Đăng ký / đăng nhập bằng JWT, mật khẩu băm bcrypt
- Ôn thẻ điền chỗ trống theo lịch ngắt quãng, chấm ngay trên server
- Thêm, sửa, xoá, lọc thẻ theo buổi
- Thống kê XP, level, chuỗi ngày học, số thẻ theo hộp

## Chạy server

```bash
cd server
npm install
cp .env.example .env        # điền mật khẩu PostgreSQL và JWT_SECRET
psql -U postgres -d coderecall_db -f db/init.sql
psql -U postgres -d coderecall_db -f db/seed.sql
npm run dev
```

Tài khoản mẫu: `demo@coderecall.dev` / `demo1234`

## Chạy client

```bash
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api/v1
npm run dev                 # mở http://localhost:5173
```

## API (v1)

Route có 🔒 cần header `Authorization: Bearer <token>`.

| Method | URL | Mô tả |
|---|---|---|
| GET | `/api/v1/health` | Kiểm tra server + database |
| POST | `/api/v1/auth/register` | Đăng ký `{ email, password }` → `{ user, token }` |
| POST | `/api/v1/auth/login` | Đăng nhập → `{ user, token }` |
| GET | `/api/v1/auth/me` 🔒 | User đang đăng nhập |
| GET | `/api/v1/cards` 🔒 | Danh sách thẻ của mình (lọc `?session=1`) |
| GET | `/api/v1/cards/:id` 🔒 | Lấy 1 thẻ (thẻ người khác → 403) |
| POST | `/api/v1/cards` 🔒 | Tạo thẻ |
| PUT | `/api/v1/cards/:id` 🔒 | Sửa thẻ |
| DELETE | `/api/v1/cards/:id` 🔒 | Xoá thẻ |
| GET | `/api/v1/review/today` 🔒 | Thẻ cần ôn hôm nay: thẻ mới + thẻ đến hạn (`?limit=20`) |
| POST | `/api/v1/review/:id` 🔒 | Trả lời thẻ `{ answers: [...] }` → chấm, đổi hộp, hẹn ngày ôn |
| GET | `/api/v1/stats` 🔒 | Số thẻ theo hộp, XP, level, tỉ lệ đúng, chuỗi ngày học |

Body của thẻ: `{ "title", "session" (1–28), "code" (có ___), "answers": [...], "explanation" }` — số `___` phải bằng số đáp án.

### Lịch ôn (hộp Leitner)

| Hộp | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Ôn lại sau | 1 ngày | 2 ngày | 4 ngày | 7 ngày | 15 ngày | 30 ngày |

Trả lời đúng → lên 1 hộp (+10 XP). Sai → về hộp 0, mai ôn lại (+2 XP). Mỗi 100 XP lên 1 level.

## Test

Tạo database `coderecall_test_db`, thêm `TEST_DATABASE_URL` vào `.env`, rồi:

```bash
cd server
npm test
```
