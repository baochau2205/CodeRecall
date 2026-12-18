const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const pool = require('../db');
const { resetDb } = require('./helpers');

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await pool.end();
});

describe('POST /api/v1/auth/register', () => {
  it('tạo user mới, trả 201 kèm token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'Anh@CodeRecall.dev', password: 'matkhau123' });

    expect(res.status).toBe(201);
    // email được đổi về chữ thường
    expect(res.body.data.user).toEqual({ id: 2, email: 'anh@coderecall.dev' });
    expect(res.body.data.token).toBeDefined();
    // Không bao giờ gửi password_hash ra ngoài
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('lưu mật khẩu dạng băm, không lưu mật khẩu gốc', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'anh@coderecall.dev', password: 'matkhau123' });

    const row = await pool.query("SELECT password_hash FROM users WHERE email = 'anh@coderecall.dev'");
    expect(row.rows[0].password_hash).not.toBe('matkhau123');
    expect(row.rows[0].password_hash).toMatch(/^\$2[ab]\$10\$/);
  });

  it('409 khi email đã có', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'demo@coderecall.dev', password: 'matkhau123' });
    expect(res.status).toBe(409);
  });

  it('400 khi email sai hoặc mật khẩu quá ngắn', async () => {
    const badEmail = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'khong-co-a-cong', password: 'matkhau123' });
    const shortPass = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'anh@coderecall.dev', password: '123' });

    expect(badEmail.status).toBe(400);
    expect(shortPass.status).toBe(400);
    expect(shortPass.body.error).toBe('password phải có ít nhất 6 ký tự');
  });
});

describe('POST /api/v1/auth/login', () => {
  it('đăng nhập đúng → token chứa id và email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'demo@coderecall.dev', password: 'demo1234' });

    expect(res.status).toBe(200);
    const payload = jwt.verify(res.body.data.token, process.env.JWT_SECRET);
    expect(payload.id).toBe(1);
    expect(payload.email).toBe('demo@coderecall.dev');
  });

  it('401 khi sai mật khẩu', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'demo@coderecall.dev', password: 'sai-mat-khau' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Email hoặc mật khẩu không đúng');
  });

  it('401 với cùng câu báo lỗi khi email không tồn tại', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'khongco@coderecall.dev', password: 'matkhau123' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Email hoặc mật khẩu không đúng');
  });
});

describe('GET /api/v1/auth/me', () => {
  it('trả về user khi token hợp lệ', async () => {
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'demo@coderecall.dev', password: 'demo1234' });

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.data.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user).toEqual({ id: 1, email: 'demo@coderecall.dev' });
  });

  it('401 khi token đã hết hạn', async () => {
    const expired = jwt.sign({ id: 1, email: 'demo@coderecall.dev' }, process.env.JWT_SECRET, {
      expiresIn: -10,
    });
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${expired}`);
    expect(res.status).toBe(401);
  });

  it('401 khi token ký bằng secret khác', async () => {
    const fake = jwt.sign({ id: 1, email: 'demo@coderecall.dev' }, 'secret-gia');
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${fake}`);
    expect(res.status).toBe(401);
  });
});
