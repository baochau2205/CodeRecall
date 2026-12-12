const express = require('express');

const router = express.Router();

// GET /api/v1/health — kiểm tra server còn sống
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      time: new Date().toISOString(),
    },
  });
});

module.exports = router;
