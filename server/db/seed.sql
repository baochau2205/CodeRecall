-- Dữ liệu mẫu (chạy SAU init.sql)
-- User demo: demo@coderecall.dev / mật khẩu demo1234
-- password_hash là bcrypt của "demo1234" (Step 4)
INSERT INTO users (email, password_hash)
VALUES ('demo@coderecall.dev', '$2b$10$KhJLJ18nSmkZ1gdynGoe.OA8gbyNI0BX6Iwy0nRWtZaLMwE/7agaG');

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
