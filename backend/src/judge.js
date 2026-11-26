// Chấm bài: biên dịch bằng g++ rồi chạy từng test case.
// CẢNH BÁO: chỉ dùng để test local, KHÔNG có sandbox thật sự.
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

function hasCompiler() {
  const r = spawnSync('g++', ['--version']);
  return !r.error && r.status === 0;
}

function run(cmd, args, { input = '', timeoutMs = 5000, cwd } = {}) {
  return new Promise((resolve) => {
    const start = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ stdout, stderr, timedOut, timeMs: Date.now() - start, ...result });
    };

    const child = spawn(cmd, args, { cwd });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (d) => { if (stdout.length < 1e6) stdout += d; });
    child.stderr.on('data', (d) => { if (stderr.length < 1e5) stderr += d; });
    child.on('error', (error) => finish({ error, code: null }));
    child.on('close', (code) => finish({ code }));
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

// Frontend mock data lưu xuống dòng dạng chữ "\n" (2 ký tự) -> đổi thành xuống dòng thật
function unescapeNewlines(s) {
  const str = String(s);
  return !str.includes('\n') && str.includes('\\n') ? str.replace(/\\n/g, '\n') : str;
}

// So sánh output: bỏ qua khác biệt CRLF/LF và khoảng trắng cuối dòng
function normalize(s) {
  return unescapeNewlines(s)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();
}

function prepareInput(s) {
  const text = unescapeNewlines(s);
  return text.endsWith('\n') ? text : text + '\n';
}

/**
 * @param {string} code
 * @param {{id:string,input:string,expectedOutput:string}[]} testCases
 * @param {{timeLimitSec?:number}} opts
 * @returns {{status:string, score:number, executionTime:number, message:string, testResults:object[]}}
 *   status khớp type Submission của frontend; executionTime tính bằng giây
 */
async function judge(code, testCases, { timeLimitSec = 1 } = {}) {
  const failAll = (status, message) => ({
    status,
    score: 0,
    executionTime: 0,
    message,
    testResults: testCases.map((tc) => ({
      testCaseId: tc.id, passed: false, executionTime: 0, memory: 0, error: message,
    })),
  });

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-'));
  const exe = path.join(dir, process.platform === 'win32' ? 'main.exe' : 'main');
  const src = path.join(dir, 'main.cpp');

  try {
    fs.writeFileSync(src, code);

    const compile = await run('g++', ['-O2', '-std=c++17', src, '-o', exe], { timeoutMs: 15000 });
    if (compile.error) return failAll('system_error', 'Không tìm thấy g++ trên máy');
    if (compile.timedOut || compile.code !== 0) return failAll('compile_error', compile.stderr.slice(0, 2000));

    const testResults = [];
    let firstFailure = null;
    let maxMs = 0;

    for (const tc of testCases) {
      const r = await run(exe, [], { input: prepareInput(tc.input), timeoutMs: timeLimitSec * 1000 });
      maxMs = Math.max(maxMs, r.timeMs);

      let passed = false;
      let error;
      let reason;
      if (r.timedOut) { reason = 'time_limit'; error = 'Quá thời gian cho phép'; }
      else if (r.code !== 0) { reason = 'runtime_error'; error = `Lỗi runtime (exit ${r.code})`; }
      else if (normalize(r.stdout) !== normalize(tc.expectedOutput)) { reason = 'wrong_answer'; error = 'Sai kết quả'; }
      else passed = true;

      if (!passed && !firstFailure) firstFailure = reason;
      testResults.push({
        testCaseId: tc.id,
        passed,
        executionTime: r.timeMs / 1000,
        memory: 0,
        output: r.stdout.slice(0, 500),
        ...(error ? { error } : {}),
      });
    }

    const passedCount = testResults.filter((t) => t.passed).length;
    return {
      status: firstFailure || 'accepted',
      score: testCases.length ? Math.round((passedCount / testCases.length) * 100) : 0,
      executionTime: maxMs / 1000,
      message: firstFailure ? `Đúng ${passedCount}/${testCases.length} test` : 'Accepted',
      testResults,
    };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { judge, normalize, hasCompiler };
