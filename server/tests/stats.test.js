const request = require('supertest');
const app = require('../app');
const pool = require('../db');
const { resetDb, loginDemo, registerUser } = require('./helpers');

let token;
const auth = () => ({ Authorization: `Bearer ${token}` });

// Ghi 1 lần ôn cách đây `daysAgo` ngày
async function addReview(cardId, correct, daysAgo) {
  await pool.query(
    `INSERT INTO reviews (user_id, card_id, correct, xp, reviewed_at)
     VALUES (1, $1, $2, $3, NOW() - make_interval(days => $4))`,
    [cardId, correct, correct ? 10 : 2, daysAgo]
  );
}

beforeEach(async () => {
  await resetDb();
  token = await loginDemo();
});

afterAll(async () => {
  await pool.end();
});

describe('GET /api/v1/stats', () => {
  it('user mới chưa ôn: mọi số liệu là 0, 2 thẻ mới cần ôn', async () => {
    const res = await request(app).get('/api/v1/stats').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      totalCards: 2,
      newCards: 2,
      dueToday: 2,
      boxes: [0, 0, 0, 0, 0, 0],
      xp: 0,
      level: 1,
      totalReviews: 0,
      correctRate: 0,
      reviewsToday: 0,
      streak: 0,
      bestStreak: 0,
      studyDays: 0,
    });
  });

  it('sau khi trả lời qua API: hộp, XP, tỉ lệ đúng, chuỗi 1 ngày', async () => {
    await request(app).post('/api/v1/review/1').set(auth()).send({ answers: ['await'] });
    await request(app).post('/api/v1/review/2').set(auth()).send({ answers: ['filter', 'sai'] });

    const res = await request(app).get('/api/v1/stats').set(auth());
    expect(res.body.data).toMatchObject({
      totalCards: 2,
      newCards: 0,
      dueToday: 0, // thẻ 1 hẹn 2 ngày, thẻ 2 hẹn ngày mai
      boxes: [1, 1, 0, 0, 0, 0],
      xp: 12,
      totalReviews: 2,
      correctRate: 50,
      reviewsToday: 2,
      streak: 1,
      studyDays: 1,
    });
  });

  it('tính chuỗi ngày học và chuỗi dài nhất từ lịch sử', async () => {
    // Chuỗi cũ 4 ngày (10–7 ngày trước), rồi chuỗi hiện tại 3 ngày (2, 1, 0 ngày trước)
    for (const daysAgo of [10, 9, 8, 7, 2, 1, 0]) {
      await addReview(1, true, daysAgo);
    }
    // 2 lần ôn trong cùng 1 ngày chỉ tính là 1 ngày học
    await addReview(2, false, 0);

    const res = await request(app).get('/api/v1/stats').set(auth());
    expect(res.body.data).toMatchObject({
      streak: 3,
      bestStreak: 4,
      studyDays: 7,
      reviewsToday: 2,
      totalReviews: 8,
      xp: 72,
      correctRate: 88, // 7/8 = 87.5% → làm tròn 88
    });
  });

  it('hôm nay chưa ôn nhưng hôm qua có → chuỗi vẫn còn', async () => {
    await addReview(1, true, 2);
    await addReview(1, true, 1);
    const res = await request(app).get('/api/v1/stats').set(auth());
    expect(res.body.data.streak).toBe(2);
    expect(res.body.data.reviewsToday).toBe(0);
  });

  it('đủ 100 XP thì lên level 2', async () => {
    for (let i = 0; i < 10; i++) await addReview(1, true, 0);
    const res = await request(app).get('/api/v1/stats').set(auth());
    expect(res.body.data.xp).toBe(100);
    expect(res.body.data.level).toBe(2);
  });

  it('chỉ tính số liệu của user đang đăng nhập; 401 khi chưa đăng nhập', async () => {
    await addReview(1, true, 0);
    const other = await registerUser('ban@coderecall.dev');
    const res = await request(app)
      .get('/api/v1/stats')
      .set('Authorization', `Bearer ${other}`);
    expect(res.body.data).toMatchObject({ totalCards: 0, xp: 0, streak: 0 });

    const noToken = await request(app).get('/api/v1/stats');
    expect(noToken.status).toBe(401);
  });
});
