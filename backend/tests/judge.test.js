// Test thật cho bộ chấm. Tự bỏ qua nếu máy chưa cài g++.
const { judge, normalize, hasCompiler } = require('../src/judge');

describe('normalize', () => {
  test('bỏ qua CRLF và khoảng trắng cuối dòng', () => {
    expect(normalize('3  \r\n')).toBe('3');
    expect(normalize('a \nb\n\n')).toBe('a\nb');
  });

  test('đổi chữ "\\n" (dữ liệu mock của frontend) thành xuống dòng thật', () => {
    expect(normalize('a\\nb')).toBe('a\nb');
  });
});

const maybe = hasCompiler() ? describe : describe.skip;

maybe('judge (cần g++)', () => {
  jest.setTimeout(30000);
  const sum = '#include <iostream>\nint main(){long long a,b;std::cin>>a>>b;std::cout<<a+b;}';
  const tests = [
    { id: 't1', input: '1 2', expectedOutput: '3' },
    { id: 't2', input: '5 5', expectedOutput: '10' },
  ];

  test('AC: đúng hết, score 100', async () => {
    const r = await judge(sum, tests);
    expect(r.status).toBe('accepted');
    expect(r.score).toBe(100);
    expect(r.testResults.every((t) => t.passed)).toBe(true);
  });

  test('input dạng "5\\n3" của mock data vẫn chấm đúng', async () => {
    const code = '#include <iostream>\nint main(){long long a,b;std::cin>>a>>b;std::cout<<a+b;}';
    const r = await judge(code, [{ id: 'm1', input: '5\\n3', expectedOutput: '8' }]);
    expect(r.status).toBe('accepted');
  });

  test('WA một phần: đúng 1/2 test -> score 50', async () => {
    // a*b: 1*2=2 (sai), 5*5=25 (sai) -> dùng code đúng riêng test 1
    const code = '#include <iostream>\nint main(){long long a,b;std::cin>>a>>b;std::cout<<(a==1?a+b:0);}';
    const r = await judge(code, tests);
    expect(r.status).toBe('wrong_answer');
    expect(r.score).toBe(50);
    expect(r.testResults.map((t) => t.passed)).toEqual([true, false]);
  });

  test('CE: lỗi biên dịch, mọi test đều fail', async () => {
    const r = await judge('int main(){ khong hop le }', tests);
    expect(r.status).toBe('compile_error');
    expect(r.score).toBe(0);
    expect(r.testResults).toHaveLength(2);
  });

  test('RE: truy cập con trỏ null', async () => {
    const r = await judge('int main(){ int* p = nullptr; return *p; }', tests);
    expect(r.status).toBe('runtime_error');
  });

  test('TLE: vòng lặp vô hạn', async () => {
    const r = await judge('int main(){ while(true){} }', tests, { timeLimitSec: 0.5 });
    expect(r.status).toBe('time_limit');
  });
});
