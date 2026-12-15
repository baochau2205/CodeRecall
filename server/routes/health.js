const express = require('express');
const pool = require('../db');

const router = express.Router();

// GET /api/v1/health — kiểm tra server và database còn sống
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT NOW() AS db_time');
    res.json({
      success: true,
      data: {
        status: 'ok',
        dbTime: result.rows[0].db_time,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
