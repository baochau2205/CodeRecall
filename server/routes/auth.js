const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const createError = require('../utils/createError');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Tạo JWT chứa id + email, hết hạn sau 7 ngày (Buổi 15)
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Chỉ gửi id, email cho client — KHÔNG gửi password_hash
function toUser(row) {
  return { id: row.id, email: row.email };
}

// Kiểm tra email + password. Trả về câu lỗi, hoặc null nếu hợp lệ
function validateAuth(body) {
  const { email, password } = body;
  if (typeof email !== 'string' || !email.includes('@')) {
    return 'email không hợp lệ';
  }
  if (typeof password !== 'string' || password.length < 6) {
    return 'password phải có ít nhất 6 ký tự';
  }
  return null;
}

// POST /api/v1/auth/register — tạo tài khoản mới
router.post('/register', async (req, res, next) => {
  try {
    const error = validateAuth(req.body || {});
    if (error) throw createError(400, error);

    const email = req.body.email.trim().toLowerCase();

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      throw createError(409, 'Email đã được đăng ký');
    }

    // Không bao giờ lưu mật khẩu gốc, chỉ lưu bản băm
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, passwordHash]
    );

    const user = result.rows[0];
    res.status(201).json({ success: true, data: { user: toUser(user), token: signToken(user) } });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/auth/login — đăng nhập, trả về token
router.post('/login', async (req, res, next) => {
  try {
    const error = validateAuth(req.body || {});
    if (error) throw createError(400, error);

    const email = req.body.email.trim().toLowerCase();
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    // Sai email hay sai mật khẩu đều báo cùng 1 câu, để không lộ email nào đã có
    const ok = user && (await bcrypt.compare(req.body.password, user.password_hash));
    if (!ok) {
      throw createError(401, 'Email hoặc mật khẩu không đúng');
    }

    res.json({ success: true, data: { user: toUser(user), token: signToken(user) } });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/auth/me — client dùng để kiểm tra token còn hạn không
router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

module.exports = router;
