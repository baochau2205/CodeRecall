const { nextReview, INTERVALS, MAX_BOX } = require('../utils/nextReview');

describe('nextReview (hàm thuần, không cần database)', () => {
  it('đúng → lên 1 hộp', () => {
    expect(nextReview(0, true)).toEqual({ box: 1, days: 2 });
    expect(nextReview(2, true)).toEqual({ box: 3, days: 7 });
  });

  it('sai → về hộp 0, mai ôn lại', () => {
    expect(nextReview(4, false)).toEqual({ box: 0, days: 1 });
    expect(nextReview(0, false)).toEqual({ box: 0, days: 1 });
  });

  it('đã ở hộp cuối thì đúng vẫn ở hộp cuối', () => {
    expect(nextReview(MAX_BOX, true)).toEqual({ box: 5, days: 30 });
  });

  it('khoảng cách ngày tăng dần theo hộp', () => {
    for (let i = 1; i < INTERVALS.length; i++) {
      expect(INTERVALS[i]).toBeGreaterThan(INTERVALS[i - 1]);
    }
  });
});
