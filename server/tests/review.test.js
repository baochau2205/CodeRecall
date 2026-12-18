const request = require('supertest');
const app = require('../app');
const pool = require('../db');
const { resetDb, loginDemo, registerUser } = require('./helpers');

let token;
const auth = () => ({ Authorization: `Bearer ${token}` });

// Ngày hôm nay + n ngày theo đồng hồ của PostgreSQL, dạng 'YYYY-MM-DD'
async function dbDate(n) {
  const r = await pool.query("SELECT to_char(CURRENT_DATE + $1::int, 'YYYY-MM-DD') AS d", [n]);
  return r.rows[0].d;
}

beforeEach(async () => {
  await resetDb();
  token = await loginDemo();
});

afterAll(async () => {
  await pool.end();
});

describe('GET /api/v1/review/today', () => {
  it('thẻ mới (chưa ôn) đều có trong danh sách hôm nay', async () => {
    const res = await request(app).get('/api/v1/review/today').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0]).toMatchObject({ box: 0, dueDate: null, isNew: true });
    expect(res.body.data[0].card.answers).toEqual(['await']);
  });

  it('thẻ đến hạn (hoặc quá hạn) xếp trước thẻ mới', async () => {
    await pool.query(
      "INSERT INTO progress (user_id, card_id, box, due_date) VALUES (1, 2, 3, CURRENT_DATE - 2)"
    );
    const res = await request(app).get('/api/v1/review/today').set(auth());
    expect(res.body.data.map((i) => i.card.id)).toEqual([2, 1]);
    expect(res.body.data[0]).toMatchObject({ box: 3, isNew: false });
  });

  it('thẻ chưa tới hạn thì không có trong danh sách', async () => {
    await pool.query(
      "INSERT INTO progress (user_id, card_id, box, due_date) VALUES (1, 1, 2, CURRENT_DATE + 3)"
    );
    const res = await request(app).get('/api/v1/review/today').set(auth());
    expect(res.body.data.map((i) => i.card.id)).toEqual([2]);
  });

  it('?limit=1 chỉ trả 1 thẻ, limit sai thì 400', async () => {
    const one = await request(app).get('/api/v1/review/today?limit=1').set(auth());
    expect(one.body.data).toHaveLength(1);

    const bad = await request(app).get('/api/v1/review/today?limit=0').set(auth());
    expect(bad.status).toBe(400);
  });

  it('chỉ thấy thẻ của mình, và 401 khi chưa đăng nhập', async () => {
    const other = await registerUser('ban@coderecall.dev');
    const res = await request(app)
      .get('/api/v1/review/today')
      .set('Authorization', `Bearer ${other}`);
    expect(res.body.data).toEqual([]);

    const noToken = await request(app).get('/api/v1/review/today');
    expect(noToken.status).toBe(401);
  });
});

describe('POST /api/v1/review/:id', () => {
  it('trả lời đúng lần đầu → hộp 1, ôn lại sau 2 ngày, +10 XP', async () => {
    const res = await request(app)
      .post('/api/v1/review/1')
      .set(auth())
      .send({ answers: ['await'] });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      correct: true,
      results: [true],
      box: 1,
      seen: 1,
      xp: 10,
      dueDate: await dbDate(2),
    });

    // Thẻ đã ôn xong nên biến mất khỏi danh sách hôm nay
    const today = await request(app).get('/api/v1/review/today').set(auth());
    expect(today.body.data.map((i) => i.card.id)).toEqual([2]);
  });

  it('bỏ khoảng trắng 2 đầu khi chấm', async () => {
    const res = await request(app)
      .post('/api/v1/review/2')
      .set(auth())
      .send({ answers: ['  filter ', 'map'] });
    expect(res.body.data.correct).toBe(true);
  });

  it('sai 1 chỗ trống → cả thẻ sai, về hộp 0, mai ôn, +2 XP', async () => {
    await pool.query(
      "INSERT INTO progress (user_id, card_id, box, due_date, seen) VALUES (1, 2, 4, CURRENT_DATE, 5)"
    );
    const res = await request(app)
      .post('/api/v1/review/2')
      .set(auth())
      .send({ answers: ['filter', 'forEach'] });

    expect(res.body.data).toMatchObject({
      correct: false,
      results: [true, false],
      correctAnswers: ['filter', 'map'],
      box: 0,
      seen: 6,
      xp: 2,
      dueDate: await dbDate(1),
    });
    expect(res.body.data.explanation).toMatch(/filter/);
  });

  it('phân biệt chữ hoa/thường (code JS phân biệt)', async () => {
    const res = await request(app)
      .post('/api/v1/review/1')
      .set(auth())
      .send({ answers: ['Await'] });
    expect(res.body.data.correct).toBe(false);
  });

  it('đúng liên tiếp thì lên hộp dần', async () => {
    for (let i = 0; i < 3; i++) {
      await request(app).post('/api/v1/review/1').set(auth()).send({ answers: ['await'] });
    }
    const row = await pool.query('SELECT box, seen FROM progress WHERE card_id = 1');
    expect(row.rows[0]).toEqual({ box: 3, seen: 3 });
  });

  it('ghi lịch sử vào bảng reviews', async () => {
    await request(app).post('/api/v1/review/1').set(auth()).send({ answers: ['await'] });
    await request(app).post('/api/v1/review/1').set(auth()).send({ answers: ['sai'] });

    const rows = await pool.query('SELECT correct, xp FROM reviews ORDER BY id');
    expect(rows.rows).toEqual([
      { correct: true, xp: 10 },
      { correct: false, xp: 2 },
    ]);
  });

  it('400 khi số đáp án khác số chỗ trống hoặc answers không phải mảng', async () => {
    const wrongCount = await request(app)
      .post('/api/v1/review/2')
      .set(auth())
      .send({ answers: ['filter'] });
    const notArray = await request(app)
      .post('/api/v1/review/1')
      .set(auth())
      .send({ answers: 'await' });

    expect(wrongCount.status).toBe(400);
    expect(notArray.status).toBe(400);
  });

  it('404 khi thẻ không tồn tại, 403 khi thẻ của người khác', async () => {
    const missing = await request(app)
      .post('/api/v1/review/999')
      .set(auth())
      .send({ answers: ['x'] });
    expect(missing.status).toBe(404);

    const other = await registerUser('ban@coderecall.dev');
    const forbidden = await request(app)
      .post('/api/v1/review/1')
      .set('Authorization', `Bearer ${other}`)
      .send({ answers: ['await'] });
    expect(forbidden.status).toBe(403);

    // Không có gì bị ghi vào progress/reviews
    const count = await pool.query('SELECT COUNT(*)::int AS n FROM reviews');
    expect(count.rows[0].n).toBe(0);
  });
});
