const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('./store');
const judger = require('./judge');

const JWT_SECRET = process.env.JWT_SECRET || 'local-testing-secret';
const MAX_CODE_LENGTH = 50000;
const MAX_TEST_CASES = 50;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const app = express();
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:4173'] }));
app.use(express.json({ limit: '1mb' }));

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Thiếu token đăng nhập' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token không hợp lệ hoặc đã hết hạn' });
  }
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ---------- Auth ----------
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name, role } = req.body || {};
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Email không hợp lệ' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
  }
  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Tên không được để trống' });
  }
  if (!['student', 'teacher'].includes(role)) {
    return res.status(400).json({ error: 'Vai trò phải là student hoặc teacher' });
  }
  if (store.findByEmail(email)) {
    return res.status(409).json({ error: 'Email đã tồn tại' });
  }
  const user = store.createUser({
    email, name: name.trim(), role, passwordHash: await bcrypt.hash(password, 8),
  });
  res.status(201).json(publicUser(user));
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  // Frontend cho phép gõ "admin" thay cho admin@codelab.vn
  const key = typeof email === 'string' && email.toLowerCase() === 'admin' ? 'admin@codelab.vn' : email;
  const user = typeof key === 'string' ? store.findByEmail(key) : null;
  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Sai email hoặc mật khẩu' });
  }
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, user: publicUser(user) });
});

// Bản demo: không có OTP thật, giống luồng "quên mật khẩu" của giao diện
app.post('/api/auth/reset-password', async (req, res) => {
  const { email, newPassword } = req.body || {};
  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
  }
  const user = typeof email === 'string' ? store.findByEmail(email) : null;
  if (!user) return res.status(404).json({ error: 'Email không tồn tại trong hệ thống' });
  user.passwordHash = await bcrypt.hash(newPassword, 8);
  res.json({ ok: true });
});

app.post('/api/auth/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
  }
  const user = store.findByEmail(req.user.email);
  if (!user) return res.status(404).json({ error: 'Người dùng không tồn tại' });
  if (typeof currentPassword !== 'string' || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return res.status(401).json({ error: 'Mật khẩu hiện tại không đúng' });
  }
  user.passwordHash = await bcrypt.hash(newPassword, 8);
  res.json({ ok: true });
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = store.findByEmail(req.user.email);
  if (!user) return res.status(404).json({ error: 'Người dùng không tồn tại' });
  res.json(publicUser(user));
});

// ---------- Judge ----------
app.post('/api/judge', auth, async (req, res) => {
  const { code, testCases, timeLimit = 1 } = req.body || {};

  if (typeof code !== 'string' || code.trim() === '') {
    return res.status(400).json({ error: 'Code không được rỗng' });
  }
  if (code.length > MAX_CODE_LENGTH) {
    return res.status(413).json({ error: 'Code quá dài' });
  }
  if (!Array.isArray(testCases) || testCases.length === 0 || testCases.length > MAX_TEST_CASES) {
    return res.status(400).json({ error: `testCases phải có từ 1 đến ${MAX_TEST_CASES} phần tử` });
  }
  const validCases = testCases.every(
    (tc) => tc && typeof tc.input === 'string' && typeof tc.expectedOutput === 'string',
  );
  if (!validCases) {
    return res.status(400).json({ error: 'Mỗi test case cần input và expectedOutput kiểu chuỗi' });
  }
  if (typeof timeLimit !== 'number' || !(timeLimit >= 0.1 && timeLimit <= 10)) {
    return res.status(400).json({ error: 'timeLimit phải từ 0.1 đến 10 giây' });
  }

  const cases = testCases.map((tc, i) => ({ id: tc.id ?? `tc${i + 1}`, input: tc.input, expectedOutput: tc.expectedOutput }));
  const result = await judger.judge(code, cases, { timeLimitSec: timeLimit });
  res.json(result);
});

app.use((req, res) => res.status(404).json({ error: 'Route không tồn tại' }));

module.exports = app;
