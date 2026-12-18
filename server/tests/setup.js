require('dotenv').config();

// Test sẽ XOÁ và tạo lại bảng, nên bắt buộc dùng database riêng cho test (Buổi 25)
if (!process.env.TEST_DATABASE_URL) {
  throw new Error('Thiếu TEST_DATABASE_URL trong .env — tạo database coderecall_test_db trước khi chạy test');
}
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;

// Test dùng secret riêng, không cần JWT_SECRET thật trong .env
process.env.JWT_SECRET = 'test-secret';
