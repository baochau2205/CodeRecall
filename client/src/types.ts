// Kiểu dữ liệu khớp với JSON server trả về (Buổi 9, 10)

export interface User {
  id: number;
  email: string;
}

export interface Card {
  id: number;
  title: string;
  session: number | null;
  code: string; // có các chỗ trống ___
  answers: string[]; // đáp án theo thứ tự chỗ trống
  explanation: string | null;
  createdAt: string;
}

// 1 thẻ trong danh sách "Hôm nay" (GET /review/today)
export interface ReviewItem {
  card: Card;
  box: number;
  dueDate: string | null; // null khi là thẻ mới
  isNew: boolean;
}

// Kết quả sau khi trả lời 1 thẻ (POST /review/:id)
export interface ReviewResult {
  correct: boolean;
  results: boolean[];
  correctAnswers: string[];
  explanation: string | null;
  box: number;
  dueDate: string;
  seen: number;
  xp: number;
}

export interface Stats {
  totalCards: number;
  newCards: number;
  dueToday: number;
  boxes: number[];
  xp: number;
  level: number;
  totalReviews: number;
  correctRate: number;
  reviewsToday: number;
  streak: number;
  bestStreak: number;
  studyDays: number;
}

// Dạng chung mọi response: { success, data } hoặc { success: false, error } (Buổi 14)
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Dữ liệu trả về khi đăng ký / đăng nhập
export interface AuthData {
  user: User;
  token: string;
}
