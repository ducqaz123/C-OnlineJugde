export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  avatar?: string;
  organizationIds?: string[];
  isOnline?: boolean; // Trạng thái đang hoạt động
  lastLoginTime?: string; // Thời gian đăng nhập cuối
  stats?: {
    totalSolved: number;
    easyCount: number;
    mediumCount: number;
    hardCount: number;
    accuracy: number;
    totalSubmissions: number;
  };
}

export interface Organization {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  studentIds: string[];
  createdAt: string;
  startDate: string; // Ngày mở lớp
  registrationDeadline: string; // Ngày khóa đăng ký
  maxStudents: number; // Số lượng slot
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string; // Basic, Vòng lặp, Set, Map, Tìm kiếm...
  timeLimit: number; // seconds
  memoryLimit: number; // MB
  testCases: TestCase[];
  createdBy: string;
  organizationId?: string;
  tags: string[];
  createdAt: string;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface Submission {
  id: string;
  problemId: string;
  userId: string;
  code: string;
  language: string;
  status: 'pending' | 'running' | 'accepted' | 'wrong_answer' | 'time_limit' | 'runtime_error' | 'compile_error';
  score: number;
  executionTime?: number;
  memory?: number;
  submittedAt: string;
  testResults?: TestResult[];
}

export interface TestResult {
  testCaseId: string;
  passed: boolean;
  executionTime: number;
  memory: number;
  output?: string;
  error?: string;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  problemIds: string[]; // Deprecated: kept for backward compatibility
  customProblems?: Problem[]; // Đề bài riêng của contest
  organizationId?: string;
  createdBy: string;
  participants: string[];
}

export interface LearningPath {
  studentId: string;
  currentLevel: string;
  strengths: string[];
  weaknesses: string[];
  recommendedProblems: string[];
  progressStats: {
    totalSolved: number;
    easyCount: number;
    mediumCount: number;
    hardCount: number;
    accuracy: number;
  };
}

export interface CheatDetection {
  submissionId: string;
  userId: string;
  contestId?: string;
  suspicionLevel: 'low' | 'medium' | 'high';
  reasons: string[];
  similarSubmissions?: {
    userId: string;
    similarity: number;
  }[];
  detectedAt: string;
}

export interface OrganizationJoinRequest {
  id: string;
  organizationId: string;
  studentId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  respondedAt?: string;
}