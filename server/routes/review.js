const express = require('express');
const pool = require('../db');
const createError = require('../utils/createError');
const toCard = require('../utils/toCard');
const { nextReview } = require('../utils/nextReview');
const { requireAuth, requireOwner } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Điểm kinh nghiệm mỗi lần trả lời
const XP_CORRECT = 10;
const XP_WRONG = 2; // sai vẫn được ít XP vì đã chịu khó ôn

// So từng chỗ trống, bỏ khoảng trắng 2 đầu. Phân biệt hoa/thường vì code JS phân biệt
// Trả về mảng true/false cho từng chỗ trống
function gradeAnswers(userAnswers, correctAnswers) {
  return correctAnswers.map((answer, i) => userAnswers[i].trim() === answer.trim());
}

// GET /api/v1/review/today?limit=20 — các thẻ cần ôn hôm nay
// Gồm: thẻ mới (chưa có progress) + thẻ có due_date <= hôm nay
router.get('/today', async (req, res, next) => {
  try {
    const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw createError(400, 'limit phải là số nguyên từ 1 đến 100');
    }

    // LEFT JOIN: thẻ chưa ôn lần nào vẫn có, nhưng p.box = NULL (Buổi 16, 18)
    // to_char đổi DATE thành chuỗi 'YYYY-MM-DD' để không bị lệch múi giờ
    const result = await pool.query(
      `SELECT c.*, p.box, to_char(p.due_date, 'YYYY-MM-DD') AS due_date
       FROM cards c
       LEFT JOIN progress p ON p.card_id = c.id AND p.user_id = $1
       WHERE c.user_id = $1
         AND (p.id IS NULL OR p.due_date <= CURRENT_DATE)
       ORDER BY p.due_date ASC NULLS LAST, c.id
       LIMIT $2`,
      [req.user.id, limit]
    );

    const items = result.rows.map((row) => ({
      card: toCard(row),
      box: row.box ?? 0,
      dueDate: row.due_date,
      isNew: row.box === null,
    }));

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/review/:id — trả lời 1 thẻ. Body: { "answers": ["await"] }
// Server tự chấm, cập nhật hộp + ngày ôn tiếp, ghi lịch sử để tính XP
router.post('/:id', requireOwner, async (req, res, next) => {
  try {
    const card = toCard(req.card);
    const { answers } = req.body || {};

    if (!Array.isArray(answers) || !answers.every((a) => typeof a === 'string')) {
      throw createError(400, 'answers phải là mảng chuỗi');
    }
    if (answers.length !== card.answers.length) {
      throw createError(400, `Thẻ có ${card.answers.length} chỗ trống nhưng gửi ${answers.length} đáp án`);
    }

    const results = gradeAnswers(answers, card.answers);
    const correct = results.every((r) => r);

    // Hộp hiện tại (chưa ôn lần nào thì là hộp 0)
    const prev = await pool.query(
      'SELECT box FROM progress WHERE user_id = $1 AND card_id = $2',
      [req.user.id, card.id]
    );
    const isFirstTime = prev.rows.length === 0;
    const currentBox = isFirstTime ? 0 : prev.rows[0].box;

    const schedule = nextReview(currentBox, correct);

    // Lần đầu thì INSERT, các lần sau thì UPDATE
    // CURRENT_DATE + số ngày = ngày ôn tiếp theo
    let saved;
    if (isFirstTime) {
      saved = await pool.query(
        `INSERT INTO progress (user_id, card_id, box, due_date, seen)
         VALUES ($1, $2, $3, CURRENT_DATE + $4::int, 1)
         RETURNING box, seen, to_char(due_date, 'YYYY-MM-DD') AS due_date`,
        [req.user.id, card.id, schedule.box, schedule.days]
      );
    } else {
      saved = await pool.query(
        `UPDATE progress
         SET box = $3, due_date = CURRENT_DATE + $4::int, seen = seen + 1
         WHERE user_id = $1 AND card_id = $2
         RETURNING box, seen, to_char(due_date, 'YYYY-MM-DD') AS due_date`,
        [req.user.id, card.id, schedule.box, schedule.days]
      );
    }

    const xp = correct ? XP_CORRECT : XP_WRONG;
    await pool.query(
      'INSERT INTO reviews (user_id, card_id, correct, xp) VALUES ($1, $2, $3, $4)',
      [req.user.id, card.id, correct, xp]
    );

    res.json({
      success: true,
      data: {
        correct,
        results,
        correctAnswers: card.answers,
        explanation: card.explanation,
        box: saved.rows[0].box,
        dueDate: saved.rows[0].due_date,
        seen: saved.rows[0].seen,
        xp,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
