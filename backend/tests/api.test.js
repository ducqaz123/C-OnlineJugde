// Test API: mock judge để không phụ thuộc g++ (kỹ thuật mocking/isolation)
jest.mock('../src/judge');

const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');
const judger = require('../src/judge');

const newUser = { email: 'alice@example.com', password: 'secret123', name: 'Alice', role: 'student' };
const cases = [{ id: 'tc1', input: '1 2', expectedOutput: '3' }];

async function loginToken(creds = { email: 'admin@codelab.vn', password: '123456' }) {
  const res = await request(app).post('/api/auth/login').send(creds);
  return res.body.token;
}

beforeEach(() => {
  store.reset();
  judger.judge.mockReset();
});

describe('Register', () => {
  test('đăng ký thành công -> 201, không lộ mật khẩu', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ email: newUser.email, name: 'Alice', role: 'student' });
    expect(res.body).not.toHaveProperty('passwordHash');
    expect(res.body).not.toHaveProperty('password');
  });

  test.each([
    ['email sai định dạng', { email: 'abc' }],
    ['password quá ngắn (5 ký tự)', { password: '12345' }],
    ['tên rỗng', { name: '   ' }],
    ['role không hợp lệ', { role: 'superuser' }],
    ['không cho tự đăng ký admin', { role: 'admin' }],
  ])('thất bại: %s -> 400', async (_n, override) => {
    const res = await request(app).post('/api/auth/register').send({ ...newUser, ...override });
    expect(res.status).toBe(400);
  });

  test('biên: password đúng 6 ký tự được chấp nhận', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...newUser, password: '123456' });
    expect(res.status).toBe(201);
  });

  test('email trùng (không phân biệt hoa thường) -> 409', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const res = await request(app).post('/api/auth/register').send({ ...newUser, email: 'ALICE@example.com' });
    expect(res.status).toBe(409);
  });

  test('không có body -> 400', async () => {
    const res = await request(app).post('/api/auth/register');
    expect(res.status).toBe(400);
  });
});

describe('Login', () => {
  test('admin mặc định đăng nhập được', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@codelab.vn', password: '123456' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
    expect(typeof res.body.token).toBe('string');
  });

  test('gõ "admin" thay cho email vẫn đăng nhập được', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin', password: '123456' });
    expect(res.status).toBe(200);
  });

  test('user vừa đăng ký đăng nhập được', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const res = await request(app).post('/api/auth/login').send({ email: newUser.email, password: newUser.password });
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Alice');
  });

  test.each([
    ['sai mật khẩu', { email: 'admin@codelab.vn', password: 'wrong' }],
    ['email không tồn tại', { email: 'nobody@x.com', password: '123456' }],
    ['thiếu password', { email: 'admin@codelab.vn' }],
    ['body rỗng', {}],
  ])('thất bại: %s -> 401', async (_n, body) => {
    const res = await request(app).post('/api/auth/login').send(body);
    expect(res.status).toBe(401);
  });
});

describe('Reset password', () => {
  test('đổi mật khẩu rồi đăng nhập bằng mật khẩu mới', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const r = await request(app).post('/api/auth/reset-password').send({ email: newUser.email, newPassword: 'newpass99' });
    expect(r.status).toBe(200);

    const oldLogin = await request(app).post('/api/auth/login').send({ email: newUser.email, password: newUser.password });
    expect(oldLogin.status).toBe(401);
    const newLogin = await request(app).post('/api/auth/login').send({ email: newUser.email, password: 'newpass99' });
    expect(newLogin.status).toBe(200);
  });

  test('email không tồn tại -> 404', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({ email: 'no@x.com', newPassword: 'newpass99' });
    expect(res.status).toBe(404);
  });

  test('mật khẩu mới quá ngắn -> 400', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({ email: 'admin@codelab.vn', newPassword: '123' });
    expect(res.status).toBe(400);
  });
});

describe('Change password', () => {
  const change = (token, body) =>
    request(app).post('/api/auth/change-password').set('Authorization', `Bearer ${token}`).send(body);

  test('đổi thành công rồi đăng nhập bằng mật khẩu mới', async () => {
    const token = await loginToken();
    const res = await change(token, { currentPassword: '123456', newPassword: 'newpass99' });
    expect(res.status).toBe(200);
    const login = await request(app).post('/api/auth/login').send({ email: 'admin@codelab.vn', password: 'newpass99' });
    expect(login.status).toBe(200);
  });

  test('sai mật khẩu hiện tại -> 401', async () => {
    const res = await change(await loginToken(), { currentPassword: 'wrong', newPassword: 'newpass99' });
    expect(res.status).toBe(401);
  });

  test('mật khẩu mới quá ngắn -> 400', async () => {
    const res = await change(await loginToken(), { currentPassword: '123456', newPassword: '123' });
    expect(res.status).toBe(400);
  });

  test('chưa đăng nhập -> 401', async () => {
    const res = await request(app).post('/api/auth/change-password').send({ currentPassword: '123456', newPassword: 'newpass99' });
    expect(res.status).toBe(401);
  });
});

describe('Auth middleware (/api/auth/me)', () => {
  test('có token hợp lệ -> trả thông tin user', async () => {
    const token = await loginToken();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('admin@codelab.vn');
  });

  test('không có token -> 401', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  test('token giả -> 401', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer fake.token.here');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/judge', () => {
  const post = (token, body) =>
    request(app).post('/api/judge').set('Authorization', `Bearer ${token}`).send(body);

  test('không có token -> 401 và không gọi bộ chấm', async () => {
    const res = await request(app).post('/api/judge').send({ code: 'x', testCases: cases });
    expect(res.status).toBe(401);
    expect(judger.judge).not.toHaveBeenCalled();
  });

  test.each([
    ['code rỗng', { code: '  ', testCases: cases }, 400],
    ['thiếu code', { testCases: cases }, 400],
    ['code quá dài (50.001 ký tự)', { code: 'a'.repeat(50001), testCases: cases }, 413],
    ['testCases rỗng', { code: 'int main(){}', testCases: [] }, 400],
    ['testCases không phải mảng', { code: 'int main(){}', testCases: 'abc' }, 400],
    ['test case thiếu expectedOutput', { code: 'int main(){}', testCases: [{ input: '1' }] }, 400],
    ['quá 50 test case', { code: 'int main(){}', testCases: Array(51).fill(cases[0]) }, 400],
    ['timeLimit quá nhỏ (0.05)', { code: 'int main(){}', testCases: cases, timeLimit: 0.05 }, 400],
    ['timeLimit quá lớn (11)', { code: 'int main(){}', testCases: cases, timeLimit: 11 }, 400],
  ])('validate: %s', async (_n, body, status) => {
    const res = await post(await loginToken(), body);
    expect(res.status).toBe(status);
    expect(judger.judge).not.toHaveBeenCalled();
  });

  test('biên: đúng 50 test case và timeLimit 10 được chấp nhận', async () => {
    judger.judge.mockResolvedValue({ status: 'accepted', score: 100, executionTime: 0, message: '', testResults: [] });
    const res = await post(await loginToken(), { code: 'int main(){}', testCases: Array(50).fill(cases[0]), timeLimit: 10 });
    expect(res.status).toBe(200);
  });

  test('trả kết quả của bộ chấm và truyền đúng tham số', async () => {
    const result = {
      status: 'wrong_answer', score: 50, executionTime: 0.01, message: 'Đúng 1/2 test',
      testResults: [{ testCaseId: 'tc1', passed: true, executionTime: 0.01, memory: 0 }],
    };
    judger.judge.mockResolvedValue(result);

    const res = await post(await loginToken(), { code: 'int main(){}', testCases: cases, timeLimit: 2 });
    expect(res.status).toBe(200);
    expect(res.body).toEqual(result);
    expect(judger.judge).toHaveBeenCalledWith('int main(){}', cases, { timeLimitSec: 2 });
  });

  test('tự gán id cho test case thiếu id', async () => {
    judger.judge.mockResolvedValue({ status: 'accepted', score: 100, executionTime: 0, message: '', testResults: [] });
    await post(await loginToken(), { code: 'int main(){}', testCases: [{ input: '1', expectedOutput: '1' }] });
    expect(judger.judge.mock.calls[0][1][0].id).toBe('tc1');
  });
});

test('route không tồn tại -> 404', async () => {
  const res = await request(app).get('/api/khong-co');
  expect(res.status).toBe(404);
});

test('health check', async () => {
  const res = await request(app).get('/api/health');
  expect(res.body).toEqual({ status: 'ok' });
});
