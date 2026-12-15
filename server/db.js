const { Pool } = require('pg');

// Đọc chuỗi kết nối từ file .env (Buổi 17)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;
