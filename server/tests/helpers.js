const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../app');
const pool = require('../db');

const initSql = fs.readFileSync(path.join(__dirname, '../db/init.sql'), 'utf8');
const seedSql = fs.readFileSync(path.join(__dirname, '../db/seed.sql'), 'utf8');

// Database sạch: user demo (id 1) + 2 thẻ mẫu của user demo
async function resetDb() {
  await pool.query(initSql);
  await pool.query(seedSql);
}

// Đăng nhập user demo, trả về token để gắn vào header
async function loginDemo() {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'demo@coderecall.dev', password: 'demo1234' });
  return res.body.data.token;
}

// Tạo thêm 1 user mới (để test quyền 403), trả về token
async function registerUser(email) {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'matkhau123' });
  return res.body.data.token;
}

module.exports = { resetDb, loginDemo, registerUser };
