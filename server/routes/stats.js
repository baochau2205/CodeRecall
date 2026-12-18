const express = require('express');
const pool = require('../db');
const { MAX_BOX } = require('../utils/nextReview');
const { calcStreak, calcBestStreak } = require('../utils/streak');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const XP_PER_LEVEL = 100;

// GET /api/v1/stats — thống kê học của user đang đăng nhập
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.id;

    // 1. Tổng số thẻ
    const cards = await pool.query(
      'SELECT COUNT(*)::int AS total FROM cards WHERE user_id = $1',
      [userId]
    );

    // 2. Số thẻ trong từng hộp (GROUP BY — Buổi 16)
    const boxRows = await pool.query(
      'SELECT box, COUNT(*)::int AS n FROM progress WHERE user_id = $1 GROUP BY box',
      [userId]
    );
    const boxes = Array(MAX_BOX + 1).fill(0); // [0, 0, 0, 0, 0, 0]
    boxRows.rows.forEach((row) => {
      boxes[row.box] = row.n;
    });
    const learned = boxes.reduce((sum, n) => sum + n, 0);

    // 3. Số thẻ cần ôn hôm nay (cùng điều kiện với GET /review/today)
    const due = await pool.query(
      `SELECT COUNT(*)::int AS n
       FROM cards c
       LEFT JOIN progress p ON p.card_id = c.id AND p.user_id = $1
       WHERE c.user_id = $1 AND (p.id IS NULL OR p.due_date <= CURRENT_DATE)`,
      [userId]
    );

    // 4. Tổng XP, số lần trả lời, số lần đúng, số lần ôn hôm nay
    // COALESCE: chưa ôn lần nào thì SUM trả NULL → đổi thành 0
    const summary = await pool.query(
      `SELECT COALESCE(SUM(xp), 0)::int AS xp,
              COUNT(*)::int AS total,
              COALESCE(SUM(CASE WHEN correct THEN 1 ELSE 0 END), 0)::int AS correct,
              COALESCE(SUM(CASE WHEN reviewed_at::date = CURRENT_DATE THEN 1 ELSE 0 END), 0)::int AS today
       FROM reviews WHERE user_id = $1`,
      [userId]
    );
    const s = summary.rows[0];

    // 5. Các ngày có ôn bài + ngày hôm nay (theo đồng hồ database) để tính chuỗi
    const dayRows = await pool.query(
      `SELECT DISTINCT to_char(reviewed_at::date, 'YYYY-MM-DD') AS day
       FROM reviews WHERE user_id = $1`,
      [userId]
    );
    const todayRow = await pool.query("SELECT to_char(CURRENT_DATE, 'YYYY-MM-DD') AS today");
    const days = dayRows.rows.map((row) => row.day);
    const today = todayRow.rows[0].today;

    res.json({
      success: true,
      data: {
        totalCards: cards.rows[0].total,
        newCards: cards.rows[0].total - learned,
        dueToday: due.rows[0].n,
        boxes,
        xp: s.xp,
        level: Math.floor(s.xp / XP_PER_LEVEL) + 1,
        totalReviews: s.total,
        // Tỉ lệ đúng theo %, làm tròn. Chưa ôn lần nào thì 0
        correctRate: s.total === 0 ? 0 : Math.round((s.correct / s.total) * 100),
        reviewsToday: s.today,
        streak: calcStreak(days, today),
        bestStreak: calcBestStreak(days),
        studyDays: days.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
