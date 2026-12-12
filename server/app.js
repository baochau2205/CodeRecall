const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/v1/health', healthRouter);

// 404 cho mọi route không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Không tìm thấy ${req.method} ${req.originalUrl}`,
  });
});

// Không gọi app.listen ở đây để Supertest import được (Buổi 25)
module.exports = app;
