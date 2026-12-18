// Cộng/trừ ngày cho chuỗi 'YYYY-MM-DD'. Dùng UTC để không bị lệch múi giờ
function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Chuỗi ngày học hiện tại: đếm số ngày liền nhau có ôn bài, tính lùi từ hôm nay.
// Hôm nay chưa ôn thì vẫn giữ chuỗi nếu hôm qua có ôn (còn cả ngày để ôn tiếp)
// days: các ngày có ôn, dạng 'YYYY-MM-DD'. today: ngày hôm nay, cùng dạng
function calcStreak(days, today) {
  const studied = new Set(days);
  let day = studied.has(today) ? today : addDays(today, -1);
  let streak = 0;

  while (studied.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

// Chuỗi dài nhất từ trước tới nay
function calcBestStreak(days) {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let current = 0;

  sorted.forEach((day, i) => {
    // Ngày này liền sau ngày trước → nối chuỗi, không thì bắt đầu chuỗi mới
    current = i > 0 && addDays(sorted[i - 1], 1) === day ? current + 1 : 1;
    best = Math.max(best, current);
  });
  return best;
}

module.exports = { addDays, calcStreak, calcBestStreak };
