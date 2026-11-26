import { Problem, TestResult, UserRole } from '../types';

// Mặc định gọi thẳng backend local. Có thể đổi bằng biến VITE_API_URL trong file .env
const BASE: string = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000';

let token: string | null = null;
export const setToken = (t: string | null) => { token = t; };

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Không kết nối được backend. Hãy chạy "npm start" trong thư mục backend.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? 'Lỗi không xác định');
  return data as T;
}

export interface ApiUser { id: string; name: string; email: string; role: UserRole }

export interface JudgeResult {
  status: 'accepted' | 'wrong_answer' | 'time_limit' | 'runtime_error' | 'compile_error';
  score: number;
  executionTime: number; // giây
  message: string;
  testResults: TestResult[];
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: ApiUser }>('/api/auth/login', { email, password }),

  register: (email: string, password: string, name: string, role: UserRole) =>
    request<ApiUser>('/api/auth/register', { email, password, name, role }),

  resetPassword: (email: string, newPassword: string) =>
    request<{ ok: true }>('/api/auth/reset-password', { email, newPassword }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: true }>('/api/auth/change-password', { currentPassword, newPassword }),

  async judge(code: string, problem: Problem): Promise<JudgeResult> {
    const result = await request<JudgeResult & { status: string }>('/api/judge', {
      code,
      timeLimit: problem.timeLimit,
      testCases: problem.testCases.map((tc) => ({ id: tc.id, input: tc.input, expectedOutput: tc.expectedOutput })),
    });
    if (result.status === 'system_error') throw new ApiError(500, result.message);
    return result;
  },
};

export const STATUS_LABEL: Record<JudgeResult['status'], string> = {
  accepted: 'Accepted',
  wrong_answer: 'Wrong Answer',
  time_limit: 'Time Limit Exceeded',
  runtime_error: 'Runtime Error',
  compile_error: 'Compile Error',
};
