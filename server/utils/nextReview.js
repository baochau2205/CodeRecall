// Lịch ôn ngắt quãng kiểu hộp Leitner (hộp 0–5)
// Số ngày chờ trước lần ôn tiếp theo, theo số hộp:
//   hộp:  0  1  2  3   4   5
const INTERVALS = [1, 2, 4, 7, 15, 30];
const MAX_BOX = INTERVALS.length - 1;

// Đúng → lên 1 hộp (tối đa hộp 5). Sai → về hộp 0, mai ôn lại
// Trả về { box: hộp mới, days: số ngày tới lần ôn sau }
function nextReview(box, correct) {
  const newBox = correct ? Math.min(box + 1, MAX_BOX) : 0;
  return { box: newBox, days: INTERVALS[newBox] };
}

module.exports = { nextReview, INTERVALS, MAX_BOX };
