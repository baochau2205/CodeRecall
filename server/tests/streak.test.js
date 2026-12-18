const { addDays, calcStreak, calcBestStreak } = require('../utils/streak');

describe('addDays', () => {
  it('cộng trừ ngày, qua cả tháng và năm', () => {
    expect(addDays('2026-12-18', 1)).toBe('2026-12-19');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('calcStreak', () => {
  const today = '2026-12-18';

  it('chưa ôn ngày nào → 0', () => {
    expect(calcStreak([], today)).toBe(0);
  });

  it('ôn 3 ngày liền tới hôm nay → 3', () => {
    expect(calcStreak(['2026-12-16', '2026-12-17', '2026-12-18'], today)).toBe(3);
  });

  it('hôm nay chưa ôn nhưng hôm qua có → vẫn giữ chuỗi', () => {
    expect(calcStreak(['2026-12-16', '2026-12-17'], today)).toBe(2);
  });

  it('bỏ 1 ngày thì chuỗi bị đứt', () => {
    expect(calcStreak(['2026-12-14', '2026-12-15', '2026-12-16'], today)).toBe(0);
    expect(calcStreak(['2026-12-15', '2026-12-17', '2026-12-18'], today)).toBe(2);
  });
});

describe('calcBestStreak', () => {
  it('lấy chuỗi dài nhất, không cần sắp xếp trước', () => {
    const days = ['2026-12-18', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-17'];
    expect(calcBestStreak(days)).toBe(4);
  });

  it('rỗng → 0, 1 ngày → 1', () => {
    expect(calcBestStreak([])).toBe(0);
    expect(calcBestStreak(['2026-12-18'])).toBe(1);
  });
});
