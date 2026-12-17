// Tạo lỗi có kèm mã HTTP để error handler trong app.js trả về đúng status (Buổi 13)
function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = createError;
