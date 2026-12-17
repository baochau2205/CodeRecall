const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../app');
const pool = require('../db');

const initSql = fs.readFileSync(path.join(__dirname, '../db/init.sql'), 'utf8');
const seedSql = fs.readFileSync(path.join(__dirname, '../db/seed.sql'), 'utf8');

const newCard = {
  title: 'useState cơ bản',
  session: 4,
  code: 'const [count, setCount] = ___(0);',
  answers: ['useState'],
  explanation: 'useState trả về [giá trị, hàm cập nhật].',
};

// Mỗi test bắt đầu với database sạch: 1 user demo + 2 thẻ mẫu
beforeEach(async () => {
  await pool.query(initSql);
  await pool.query(seedSql);
});

afterAll(async () => {
  await pool.end();
});

describe('GET /api/v1/health', () => {
  it('trả về status ok và giờ của database', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.dbTime).toBeDefined();
  });
});

describe('GET /api/v1/cards', () => {
  it('trả về danh sách thẻ, answers là mảng', async () => {
    const res = await request(app).get('/api/v1/cards');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[1].answers).toEqual(['filter', 'map']);
  });

  it('lọc theo ?session=', async () => {
    const res = await request(app).get('/api/v1/cards?session=1');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].session).toBe(1);
  });

  it('400 khi session không phải số', async () => {
    const res = await request(app).get('/api/v1/cards?session=abc');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('GET /api/v1/cards/:id', () => {
  it('trả về 1 thẻ', async () => {
    const res = await request(app).get('/api/v1/cards/1');
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Promise với async/await');
  });

  it('404 khi không có thẻ', async () => {
    const res = await request(app).get('/api/v1/cards/999');
    expect(res.status).toBe(404);
  });

  it('400 khi id không phải số', async () => {
    const res = await request(app).get('/api/v1/cards/abc');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/cards', () => {
  it('tạo thẻ mới, trả 201', async () => {
    const res = await request(app).post('/api/v1/cards').send(newCard);
    expect(res.status).toBe(201);
    expect(res.body.data.id).toBe(3);
    expect(res.body.data.answers).toEqual(['useState']);

    const list = await request(app).get('/api/v1/cards');
    expect(list.body.data).toHaveLength(3);
  });

  it('400 khi thiếu title', async () => {
    const res = await request(app)
      .post('/api/v1/cards')
      .send({ ...newCard, title: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('title là bắt buộc');
  });

  it('400 khi code không có chỗ trống ___', async () => {
    const res = await request(app)
      .post('/api/v1/cards')
      .send({ ...newCard, code: 'const x = 1;' });
    expect(res.status).toBe(400);
  });

  it('400 khi số chỗ trống khác số đáp án', async () => {
    const res = await request(app)
      .post('/api/v1/cards')
      .send({ ...newCard, answers: ['useState', 'thừa'] });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/1 chỗ trống/);
  });

  it('400 khi session ngoài 1–28', async () => {
    const res = await request(app)
      .post('/api/v1/cards')
      .send({ ...newCard, session: 99 });
    expect(res.status).toBe(400);
  });

  it('400 khi body là JSON hỏng', async () => {
    const res = await request(app)
      .post('/api/v1/cards')
      .set('Content-Type', 'application/json')
      .send('{"title": ');
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/v1/cards/:id', () => {
  it('sửa thẻ', async () => {
    const res = await request(app).put('/api/v1/cards/1').send(newCard);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(1);
    expect(res.body.data.title).toBe('useState cơ bản');
  });

  it('404 khi sửa thẻ không tồn tại', async () => {
    const res = await request(app).put('/api/v1/cards/999').send(newCard);
    expect(res.status).toBe(404);
  });

  it('400 khi dữ liệu sửa không hợp lệ', async () => {
    const res = await request(app)
      .put('/api/v1/cards/1')
      .send({ ...newCard, answers: [] });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/v1/cards/:id', () => {
  it('xoá thẻ và xoá luôn progress của thẻ', async () => {
    await pool.query('INSERT INTO progress (user_id, card_id) VALUES (1, 1)');

    const res = await request(app).delete('/api/v1/cards/1');
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(1);

    const again = await request(app).get('/api/v1/cards/1');
    expect(again.status).toBe(404);

    const progress = await pool.query('SELECT * FROM progress WHERE card_id = 1');
    expect(progress.rows).toHaveLength(0);
  });

  it('404 khi xoá thẻ không tồn tại', async () => {
    const res = await request(app).delete('/api/v1/cards/999');
    expect(res.status).toBe(404);
  });
});

describe('Route không tồn tại', () => {
  it('trả 404 dạng JSON', async () => {
    const res = await request(app).get('/api/v1/khong-co');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
