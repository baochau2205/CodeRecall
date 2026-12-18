const jwt = require('jsonwebtoken');
const pool = require('../db');
const createError = require('../utils/createError');

// Đọc token từ header "Authorization: Bearer <token>" (Buổi 15)
// Hợp lệ thì gắn req.user = { id, email } rồi cho đi tiếp
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return next(createError(401, 'Cần đăng nhập'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch (err) {
    next(createError(401, 'Token không hợp lệ hoặc đã hết hạn'));
  }
}

// Kiểm tra thẻ :id có tồn tại và thuộc về user đang đăng nhập (Buổi 18)
// Không có thẻ → 404, thẻ của người khác → 403
// Dùng SAU requireAuth. Thẻ tìm được gắn vào req.card
async function requireOwner(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      throw createError(400, 'id không hợp lệ');
    }

    const result = await pool.query('SELECT * FROM cards WHERE id = $1', [id]);
    const card = result.rows[0];

    if (!card) {
      throw createError(404, 'Không tìm thấy thẻ');
    }
    if (card.user_id !== req.user.id) {
      throw createError(403, 'Bạn không có quyền với thẻ này');
    }

    req.card = card;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth, requireOwner };
