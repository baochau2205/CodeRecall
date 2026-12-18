require('dotenv').config();
const app = require('./app');

// Thiếu JWT_SECRET thì không ký được token → dừng luôn, báo rõ lỗi
if (!process.env.JWT_SECRET) {
  console.error('Thiếu JWT_SECRET trong file .env (xem .env.example)');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CodeRecall API chạy tại http://localhost:${PORT}/api/v1/health`);
});
