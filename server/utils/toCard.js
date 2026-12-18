// answers lưu trong DB dạng chuỗi JSON: '["map","filter"]'
// Hàm này đổi 1 dòng DB thành object gửi cho client
// (Step 5 chuyển hàm này ra file riêng để routes/cards.js và routes/review.js cùng dùng)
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

module.exports = toCard;
