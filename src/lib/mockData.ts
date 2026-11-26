import { User, Problem, Organization, Submission, Contest, LearningPath, CheatDetection } from '../types';

// Chỉ giữ lại admin mặc định
export const mockUsers: User[] = [
  {
    id: 'admin1',
    name: 'Admin',
    email: 'admin@codelab.vn',
    role: 'admin',
    password: '123456', // Password mặc định cho demo
  },
];

export const mockOrganizations: Organization[] = [];

export const mockProblems: Problem[] = [
  {
    id: 'prob1',
    title: 'Tổng Hai Số',
    description: `Cho hai số nguyên a và b. Hãy tính tổng của chúng.

**Input:**
- Dòng đầu tiên chứa số nguyên a (-10^9 ≤ a ≤ 10^9)
- Dòng thứ hai chứa số nguyên b (-10^9 ≤ b ≤ 10^9)

**Output:**
- In ra tổng a + b

**Ví dụ:**
Input:
5
3

Output:
8`,
    difficulty: 'easy',
    category: 'Basic',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5\\n3', expectedOutput: '8', isHidden: false },
      { id: 'tc2', input: '100\\n200', expectedOutput: '300', isHidden: false },
      { id: 'tc3', input: '-5\\n10', expectedOutput: '5', isHidden: true },
    ],
    createdBy: 'admin1',
    tags: ['math', 'basic'],
    createdAt: '2025-03-01',
  },
  {
    id: 'prob1b',
    title: 'Hiệu Hai Số',
    description: `Cho hai số nguyên a và b. Hãy tính hiệu của chúng (a - b).

**Input:**
- Dòng đầu tiên chứa số nguyên a
- Dòng thứ hai chứa số nguyên b

**Output:**
- In ra hiệu a - b`,
    difficulty: 'easy',
    category: 'Basic',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '10\\n3', expectedOutput: '7', isHidden: false },
      { id: 'tc2', input: '5\\n8', expectedOutput: '-3', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['math', 'basic'],
    createdAt: '2025-03-01',
  },
  {
    id: 'prob1c',
    title: 'Tích Hai Số',
    description: `Cho hai số nguyên a và b. Hãy tính tích của chúng.

**Input:**
- Hai số nguyên a và b trên cùng một dòng

**Output:**
- In ra tích a * b`,
    difficulty: 'easy',
    category: 'Basic',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5 3', expectedOutput: '15', isHidden: false },
      { id: 'tc2', input: '7 8', expectedOutput: '56', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['math', 'basic'],
    createdAt: '2025-03-01',
  },
  // Vòng lặp problems
  {
    id: 'prob2a',
    title: 'In Số Từ 1 Đến N',
    description: `Cho số nguyên dương n. Hãy in ra các số từ 1 đến n.

**Input:**
- Một số nguyên dương n (1 ≤ n ≤ 1000)

**Output:**
- In ra các số từ 1 đến n, mỗi số cách nhau một khoảng trắng`,
    difficulty: 'easy',
    category: 'Vòng lặp',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5', expectedOutput: '1 2 3 4 5', isHidden: false },
      { id: 'tc2', input: '3', expectedOutput: '1 2 3', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['loop', 'basic'],
    createdAt: '2025-03-02',
  },
  {
    id: 'prob2b',
    title: 'Tổng Từ 1 Đến N',
    description: `Cho số nguyên dương n. Tính tổng các số từ 1 đến n.

**Input:**
- Một số nguyên dương n (1 ≤ n ≤ 10^6)

**Output:**
- In ra tổng các số từ 1 đến n`,
    difficulty: 'easy',
    category: 'Vòng lặp',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5', expectedOutput: '15', isHidden: false },
      { id: 'tc2', input: '100', expectedOutput: '5050', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['loop', 'math'],
    createdAt: '2025-03-02',
  },
  {
    id: 'prob2c',
    title: 'Tính Giai Thừa',
    description: `Tính n! (giai thừa của n).

**Input:**
- Số nguyên dương n (0 ≤ n ≤ 20)

**Output:**
- In ra n!`,
    difficulty: 'easy',
    category: 'Vòng lặp',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5', expectedOutput: '120', isHidden: false },
      { id: 'tc2', input: '0', expectedOutput: '1', isHidden: false },
      { id: 'tc3', input: '10', expectedOutput: '3628800', isHidden: true },
    ],
    createdBy: 'admin1',
    tags: ['loop', 'math'],
    createdAt: '2025-03-02',
  },
  {
    id: 'prob2d',
    title: 'Kiểm Tra Số Nguyên Tố',
    description: `Kiểm tra số n có phải là số nguyên tố không.

**Input:**
- Số nguyên dương n (2 ≤ n ≤ 10^6)

**Output:**
- In "YES" nếu n là số nguyên tố, "NO" nếu không`,
    difficulty: 'easy',
    category: 'Vòng lặp',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '7', expectedOutput: 'YES', isHidden: false },
      { id: 'tc2', input: '10', expectedOutput: 'NO', isHidden: false },
      { id: 'tc3', input: '97', expectedOutput: 'YES', isHidden: true },
    ],
    createdBy: 'admin1',
    tags: ['loop', 'math', 'prime'],
    createdAt: '2025-03-02',
  },
  {
    id: 'prob2e',
    title: 'Ước Số Chung Lớn Nhất (GCD)',
    description: `Tìm ước số chung lớn nhất của hai số a và b.

**Input:**
- Hai số nguyên dương a và b (1 ≤ a, b ≤ 10^9)

**Output:**
- In ra GCD(a, b)`,
    difficulty: 'medium',
    category: 'Vòng lặp',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '12 8', expectedOutput: '4', isHidden: false },
      { id: 'tc2', input: '15 25', expectedOutput: '5', isHidden: false },
      { id: 'tc3', input: '17 19', expectedOutput: '1', isHidden: true },
    ],
    createdBy: 'admin1',
    tags: ['loop', 'math', 'gcd'],
    createdAt: '2025-03-02',
  },
  // Mảng problems
  {
    id: 'prob3a',
    title: 'Tìm Số Lớn Nhất Trong Mảng',
    description: `Cho mảng n số nguyên. Tìm số lớn nhất trong mảng.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i] (-10^9 ≤ a[i] ≤ 10^9)

**Output:**
- In ra số lớn nhất`,
    difficulty: 'easy',
    category: 'Mảng',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5\\n1 3 7 2 5', expectedOutput: '7', isHidden: false },
      { id: 'tc2', input: '4\\n-5 -2 -8 -3', expectedOutput: '-2', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['array', 'basic'],
    createdAt: '2025-03-03',
  },
  {
    id: 'prob3b',
    title: 'Tổng Các Phần Tử Trong Mảng',
    description: `Cho mảng n số nguyên. Tính tổng tất cả các phần tử.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra tổng các phần tử`,
    difficulty: 'easy',
    category: 'Mảng',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5\\n1 2 3 4 5', expectedOutput: '15', isHidden: false },
      { id: 'tc2', input: '3\\n10 -5 7', expectedOutput: '12', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['array', 'basic'],
    createdAt: '2025-03-03',
  },
  {
    id: 'prob3c',
    title: 'Đảo Ngược Mảng',
    description: `Cho mảng n số nguyên. In ra mảng theo thứ tự ngược lại.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra mảng theo thứ tự ngược`,
    difficulty: 'easy',
    category: 'Mảng',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5\\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', isHidden: false },
      { id: 'tc2', input: '3\\n10 20 30', expectedOutput: '30 20 10', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['array'],
    createdAt: '2025-03-03',
  },
  {
    id: 'prob3d',
    title: 'Đếm Số Chẵn Trong Mảng',
    description: `Cho mảng n số nguyên. Đếm có bao nhiêu số chẵn.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra số lượng số chẵn`,
    difficulty: 'easy',
    category: 'Mảng',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5\\n1 2 3 4 5', expectedOutput: '2', isHidden: false },
      { id: 'tc2', input: '6\\n2 4 6 8 10 12', expectedOutput: '6', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['array'],
    createdAt: '2025-03-03',
  },
  // Tìm kiếm problems
  {
    id: 'prob4a',
    title: 'Tìm Kiếm Tuyến Tính',
    description: `Cho mảng n số nguyên và số x. Tìm vị trí đầu tiên của x trong mảng (đánh số từ 0).

**Input:**
- Dòng 1: Số nguyên n và x (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra vị trí của x, hoặc -1 nếu không tìm thấy`,
    difficulty: 'easy',
    category: 'Tìm kiếm',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5 7\\n1 3 7 2 5', expectedOutput: '2', isHidden: false },
      { id: 'tc2', input: '4 9\\n1 2 3 4', expectedOutput: '-1', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['search', 'array'],
    createdAt: '2025-03-04',
  },
  {
    id: 'prob4b',
    title: 'Tìm Kiếm Nhị Phân',
    description: `Cho mảng n số nguyên đã được sắp xếp tăng dần và số x. Tìm vị trí của x bằng tìm kiếm nhị phân.

**Input:**
- Dòng 1: Số nguyên n và x (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên tăng dần a[i]

**Output:**
- In ra vị trí của x (đánh số từ 0), hoặc -1 nếu không tìm thấy`,
    difficulty: 'medium',
    category: 'Tìm kiếm',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5 5\\n1 3 5 7 9', expectedOutput: '2', isHidden: false },
      { id: 'tc2', input: '6 8\\n2 4 6 8 10 12', expectedOutput: '3', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['search', 'binary-search'],
    createdAt: '2025-03-04',
  },
  {
    id: 'prob4c',
    title: 'Sắp Xếp Nổi Bọt',
    description: `Cho mảng n số nguyên. Sắp xếp mảng tăng dần bằng thuật toán Bubble Sort.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 1000)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra mảng sau khi sắp xếp`,
    difficulty: 'medium',
    category: 'Tìm kiếm',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5\\n5 2 8 1 9', expectedOutput: '1 2 5 8 9', isHidden: false },
      { id: 'tc2', input: '4\\n3 1 4 2', expectedOutput: '1 2 3 4', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['sort', 'bubble-sort'],
    createdAt: '2025-03-04',
  },
  // Set problems
  {
    id: 'prob5a',
    title: 'Loại Bỏ Phần Tử Trùng',
    description: `Cho mảng n số nguyên. In ra các phần tử không trùng lặp theo thứ tự tăng dần.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra các số không trùng theo thứ tự tăng dần`,
    difficulty: 'easy',
    category: 'Set',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '7\\n3 1 4 1 5 9 3', expectedOutput: '1 3 4 5 9', isHidden: false },
      { id: 'tc2', input: '5\\n5 5 5 5 5', expectedOutput: '5', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['set', 'unique'],
    createdAt: '2025-03-05',
  },
  {
    id: 'prob5b',
    title: 'Đếm Số Phần Tử Khác Nhau',
    description: `Cho mảng n số nguyên. Đếm có bao nhiêu số khác nhau.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra số lượng phần tử khác nhau`,
    difficulty: 'easy',
    category: 'Set',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '7\\n1 2 1 3 2 4 5', expectedOutput: '5', isHidden: false },
      { id: 'tc2', input: '4\\n10 10 10 10', expectedOutput: '1', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['set', 'counting'],
    createdAt: '2025-03-05',
  },
  // Map problems
  {
    id: 'prob6a',
    title: 'Đếm Tần Suất Xuất Hiện',
    description: `Cho mảng n số nguyên. Đếm số lần xuất hiện của mỗi số.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra các số theo thứ tự tăng dần và số lần xuất hiện của nó`,
    difficulty: 'medium',
    category: 'Map',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '7\\n1 2 1 3 2 1 4', expectedOutput: '1 3\\n2 2\\n3 1\\n4 1', isHidden: false },
      { id: 'tc2', input: '5\\n5 5 3 3 3', expectedOutput: '3 3\\n5 2', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['map', 'frequency'],
    createdAt: '2025-03-05',
  },
  {
    id: 'prob6b',
    title: 'Tìm Phần Tử Xuất Hiện Nhiều Nhất',
    description: `Cho mảng n số nguyên. Tìm số xuất hiện nhiều nhất.

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- Dòng 2: n số nguyên a[i]

**Output:**
- In ra số xuất hiện nhiều nhất (nếu có nhiều số cùng tần suất, in số nhỏ nhất)`,
    difficulty: 'medium',
    category: 'Map',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '7\\n1 2 1 3 2 1 4', expectedOutput: '1', isHidden: false },
      { id: 'tc2', input: '5\\n5 3 5 3 7', expectedOutput: '3', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['map', 'frequency'],
    createdAt: '2025-03-05',
  },
  // Stack problems
  {
    id: 'prob7a',
    title: 'Kiểm Tra Dấu Ngoặc Đúng',
    description: `Cho một chuỗi chỉ chứa các ký tự '(', ')', '{', '}', '[', ']'. Kiểm tra xem các dấu ngoặc có đúng không.

**Input:**
- Một chuỗi s (độ dài ≤ 10^5)

**Output:**
- In "YES" nếu các dấu ngoặc đúng, "NO" nếu không`,
    difficulty: 'medium',
    category: 'Stack',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '()[]{}', expectedOutput: 'YES', isHidden: false },
      { id: 'tc2', input: '([)]', expectedOutput: 'NO', isHidden: false },
      { id: 'tc3', input: '{[()]}', expectedOutput: 'YES', isHidden: true },
    ],
    createdBy: 'admin1',
    tags: ['stack', 'brackets'],
    createdAt: '2025-03-06',
  },
  {
    id: 'prob7b',
    title: 'Đảo Ngược Chuỗi Bằng Stack',
    description: `Cho một chuỗi. Đảo ngược chuỗi sử dụng Stack.

**Input:**
- Một chuỗi s (độ dài ≤ 1000)

**Output:**
- In ra chuỗi đảo ngược`,
    difficulty: 'easy',
    category: 'Stack',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: 'hello', expectedOutput: 'olleh', isHidden: false },
      { id: 'tc2', input: 'world', expectedOutput: 'dlrow', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['stack', 'string'],
    createdAt: '2025-03-06',
  },
  // Queue problems
  {
    id: 'prob8a',
    title: 'Xử Lý Hàng Đợi Cơ Bản',
    description: `Cho n thao tác với hàng đợi. Thực hiện các thao tác:
- PUSH x: Thêm x vào cuối hàng đợi
- POP: Lấy phần tử đầu ra (nếu rỗng in -1)
- FRONT: In phần tử đầu (nếu rỗng in -1)

**Input:**
- Dòng 1: Số nguyên n (1 ≤ n ≤ 10^5)
- n dòng tiếp theo: các thao tác

**Output:**
- In kết quả các thao tác POP và FRONT`,
    difficulty: 'medium',
    category: 'Queue',
    timeLimit: 1,
    memoryLimit: 256,
    testCases: [
      { id: 'tc1', input: '5\\nPUSH 1\\nPUSH 2\\nFRONT\\nPOP\\nFRONT', expectedOutput: '1\\n1\\n2', isHidden: false },
    ],
    createdBy: 'admin1',
    tags: ['queue', 'data-structure'],
    createdAt: '2025-03-06',
  },
];

// Bảng submissions sẽ trống ban đầu, chỉ hiển thị khi có user nộp bài thành công
export const mockSubmissions: Submission[] = [];

export const mockContests: Contest[] = [];

export const mockLearningPath: LearningPath = {
  studentId: '',
  currentLevel: 'Beginner',
  strengths: [],
  weaknesses: [],
  recommendedProblems: [],
  progressStats: {
    totalSolved: 0,
    easyCount: 0,
    mediumCount: 0,
    hardCount: 0,
    accuracy: 0,
  },
};

// Xóa toàn bộ dữ liệu gian lận
export const mockCheatDetections: CheatDetection[] = [];