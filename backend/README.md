# C++ Online Judge – Backend (local)

## Yêu cầu
- Node.js 18+
- `g++` trong PATH (cần khi chấm bài thật)

## Chạy
```bash
cd backend
npm install
npm start          # http://localhost:3000
npm test           # chạy test + báo cáo coverage
```

Tài khoản có sẵn: `admin@codelab.vn` / `123456` (hoặc gõ `admin`).

## API
| Method | Route | Auth | Mô tả |
|---|---|---|---|
| GET | /api/health | – | Kiểm tra server |
| POST | /api/auth/register | – | `{email, password, name, role}` (role: student/teacher) |
| POST | /api/auth/login | – | `{email, password}` -> `{token, user}` |
| POST | /api/auth/reset-password | – | `{email, newPassword}` (demo, không có OTP thật) |
| POST | /api/auth/change-password | Bearer | `{currentPassword, newPassword}` |
| GET | /api/auth/me | Bearer | Thông tin người dùng hiện tại |
| POST | /api/judge | Bearer | `{code, testCases:[{id,input,expectedOutput}], timeLimit}` (giây) |

Kết quả `/api/judge`: `{status, score, executionTime, message, testResults[]}`.
`status`: accepted, wrong_answer, time_limit, runtime_error, compile_error, system_error.

> Bộ chấm KHÔNG có sandbox, chỉ dùng chạy local với code của chính bạn.
