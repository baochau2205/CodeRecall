-- Dữ liệu mẫu cho Step 3 (chạy SAU init.sql)
-- User demo id = 1: route cards tạm dùng user này cho tới khi có đăng nhập (Step 4)
INSERT INTO users (email, password_hash)
VALUES ('demo@coderecall.dev', 'chua-co-mat-khau');

INSERT INTO cards (user_id, title, session, code, answers, explanation) VALUES
(1, 'Promise với async/await', 1,
 'async function getUser() {
  const res = ___ fetch(''/api/user'');
  return res.json();
}',
 '["await"]',
 'await chờ Promise xong rồi mới chạy dòng tiếp theo.'),
(1, 'Lọc và đổi mảng', 2,
 'const names = users.___(u => u.active).___(u => u.name);',
 '["filter","map"]',
 'filter giữ phần tử thoả điều kiện, map đổi từng phần tử thành giá trị mới.');
