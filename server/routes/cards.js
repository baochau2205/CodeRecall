const express = require('express');
const pool = require('../db');
const createError = require('../utils/createError');

const router = express.Router();

// Step 3 chưa có đăng nhập, nên tạm dùng user demo (id = 1).
// Step 4 (JWT) sẽ thay bằng req.user.id từ requireAuth.
const DEMO_USER_ID = 1;

// answers lưu trong DB dạng chuỗi JSON: '["map","filter"]'
// Hàm này đổi 1 dòng DB thành object gửi cho client
function toCard(row) {
  return {
    id: row.id,
    title: row.title,
    session: row.session,
    code: row.code,
    answers: JSON.parse(row.answers),
    explanation: row.explanation,
    createdAt: row.created_at,
  };
}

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

// Đổi :id trên URL thành số; sai định dạng thì báo 400
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw createError(400, 'id không hợp lệ');
  }
  return id;
}

// GET /api/v1/cards?session=5 — lấy danh sách thẻ (lọc theo buổi nếu có)
router.get('/', async (req, res, next) => {
  try {
    const params = [DEMO_USER_ID];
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
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const result = await pool.query(
      'SELECT * FROM cards WHERE id = $1 AND user_id = $2',
      [id, DEMO_USER_ID]
    );
    if (result.rows.length === 0) {
      throw createError(404, 'Không tìm thấy thẻ');
    }
    res.json({ success: true, data: toCard(result.rows[0]) });
  } catch (err) {
    next(err);
  }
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
        DEMO_USER_ID,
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
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const error = validateCard(req.body || {});
    if (error) throw createError(400, error);

    const { title, session, code, answers, explanation } = req.body;
    const result = await pool.query(
      `UPDATE cards
       SET title = $1, session = $2, code = $3, answers = $4, explanation = $5
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [
        title.trim(),
        session ?? null,
        code,
        JSON.stringify(answers),
        explanation ?? null,
        id,
        DEMO_USER_ID,
      ]
    );
    if (result.rows.length === 0) {
      throw createError(404, 'Không tìm thấy thẻ');
    }
    res.json({ success: true, data: toCard(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/cards/:id — xoá thẻ (progress của thẻ tự xoá nhờ ON DELETE CASCADE)
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const result = await pool.query(
      'DELETE FROM cards WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, DEMO_USER_ID]
    );
    if (result.rows.length === 0) {
      throw createError(404, 'Không tìm thấy thẻ');
    }
    res.json({ success: true, data: { id: result.rows[0].id } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
