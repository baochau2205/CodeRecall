const express = require('express');
const pool = require('../db');
const createError = require('../utils/createError');
const toCard = require('../utils/toCard');
const { requireAuth, requireOwner } = require('../middleware/auth');

const router = express.Router();

// Mọi route thẻ đều cần đăng nhập (Step 4). Sau dòng này luôn có req.user
router.use(requireAuth);

// Kiểm tra dữ liệu gửi lên. Trả về câu lỗi, hoặc null nếu hợp lệ
function validateCard(body) {
  const { title, session, code, answers, explanation } = body;

  if (typeof title !== 'string' || title.trim() === '') {
    return 'title là bắt buộc';
  }
  if (title.length > 200) {
    return 'title tối đa 200 ký tự';
  }
  if (typeof code !== 'string' || code.trim() === '') {
    return 'code là bắt buộc';
  }
  if (!code.includes('___')) {
    return 'code phải có ít nhất một chỗ trống ___';
  }
  if (!Array.isArray(answers) || answers.length === 0) {
    return 'answers phải là mảng có ít nhất 1 đáp án';
  }
  if (!answers.every((a) => typeof a === 'string' && a.trim() !== '')) {
    return 'mỗi đáp án phải là chuỗi không rỗng';
  }
  const blanks = code.split('___').length - 1;
  if (blanks !== answers.length) {
    return `code có ${blanks} chỗ trống nhưng answers có ${answers.length} đáp án`;
  }
  if (session !== undefined && session !== null) {
    if (!Number.isInteger(session) || session < 1 || session > 28) {
      return 'session phải là số nguyên từ 1 đến 28';
    }
  }
  if (explanation !== undefined && explanation !== null && typeof explanation !== 'string') {
    return 'explanation phải là chuỗi';
  }
  return null;
}

// GET /api/v1/cards?session=5 — lấy danh sách thẻ (lọc theo buổi nếu có)
router.get('/', async (req, res, next) => {
  try {
    const params = [req.user.id];
    let sql = 'SELECT * FROM cards WHERE user_id = $1';

    if (req.query.session !== undefined) {
      const session = Number(req.query.session);
      if (!Number.isInteger(session)) {
        throw createError(400, 'session phải là số nguyên');
      }
      params.push(session);
      sql += ' AND session = $2';
    }

    sql += ' ORDER BY id';
    const result = await pool.query(sql, params);
    res.json({ success: true, data: result.rows.map(toCard) });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/cards/:id — lấy 1 thẻ
// requireOwner đã tìm thẻ và kiểm tra quyền, nên chỉ cần trả req.card
router.get('/:id', requireOwner, (req, res) => {
  res.json({ success: true, data: toCard(req.card) });
});

// POST /api/v1/cards — tạo thẻ mới
router.post('/', async (req, res, next) => {
  try {
    const error = validateCard(req.body || {});
    if (error) throw createError(400, error);

    const { title, session, code, answers, explanation } = req.body;
    const result = await pool.query(
      `INSERT INTO cards (user_id, title, session, code, answers, explanation)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.user.id,
        title.trim(),
        session ?? null,
        code,
        JSON.stringify(answers),
        explanation ?? null,
      ]
    );
    res.status(201).json({ success: true, data: toCard(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/cards/:id — sửa toàn bộ thẻ
router.put('/:id', requireOwner, async (req, res, next) => {
  try {
    const error = validateCard(req.body || {});
    if (error) throw createError(400, error);

    const { title, session, code, answers, explanation } = req.body;
    const result = await pool.query(
      `UPDATE cards
       SET title = $1, session = $2, code = $3, answers = $4, explanation = $5
       WHERE id = $6
       RETURNING *`,
      [
        title.trim(),
        session ?? null,
        code,
        JSON.stringify(answers),
        explanation ?? null,
        req.card.id,
      ]
    );
    res.json({ success: true, data: toCard(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/cards/:id — xoá thẻ (progress của thẻ tự xoá nhờ ON DELETE CASCADE)
router.delete('/:id', requireOwner, async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM cards WHERE id = $1 RETURNING id', [
      req.card.id,
    ]);
    res.json({ success: true, data: { id: result.rows[0].id } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
