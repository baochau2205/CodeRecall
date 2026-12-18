const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health');
const authRouter = require('./routes/auth');
const cardsRouter = require('./routes/cards');
const reviewRouter = require('./routes/review');
const statsRouter = require('./routes/stats');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/v1/health', healthRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/cards', cardsRouter);
app.use('/api/v1/review', reviewRouter);
app.use('/api/v1/stats', statsRouter);

// 404 cho mọi route không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Không tìm thấy ${req.method} ${req.originalUrl}`,
  });
});

// Xử lý lỗi chung: route nào gọi next(err) sẽ tới đây (Buổi 13)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  // Chỉ in lỗi 500 ra console; lỗi 4xx là do client gửi sai
  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    // Không lộ chi tiết lỗi DB ra ngoài khi là lỗi 500
    error: status >= 500 ? 'Lỗi server' : err.message,
  });
});

// Không gọi app.listen ở đây để Supertest import được (Buổi 25)
module.exports = app;
