/**
 * ============================================================
 *  07-judge.spec.ts  –  KIỂM THỬ CHẤM BÀI (CHỨC NĂNG QUAN TRỌNG NHẤT)
 * ============================================================
 *  Nhóm: Function | Mức: System (frontend -> backend -> g++) | Hướng: Black-box
 *  Kỹ thuật: Equivalence (mỗi loại kết quả chấm là một lớp), Loop (nhiều test case)
 *
 *  Bài dùng để chấm: "Tổng Hai Số" (đọc a, b rồi in a + b), có 3 test case:
 *     (5, 3) -> 8      (100, 200) -> 300      (-5, 10) -> 5
 *
 *  Yêu cầu:
 *   - Backend + frontend đang chạy
 *   - Máy đã cài g++ (kiểm tra: g++ --version)
 *   - Mỗi test mất ~2-5 giây vì phải biên dịch C++ thật
 *
 *  Chạy riêng:  npx playwright test e2e/07-judge.spec.ts --headed --workers=1
 * ============================================================
 */
import { test, expect } from '@playwright/test';
import { loginAsNewStudent, openProblem, writeCodeAndRun } from './helpers.ts';

// Mỗi test được phép chạy tối đa 90 giây (biên dịch + chạy khá lâu).
test.setTimeout(90_000);

// Thời gian tối đa đợi kết quả chấm hiện ra.
const JUDGE_WAIT = { timeout: 45_000 };

// ---- Các đoạn code C++ mẫu dùng cho từng tình huống ----

// Code ĐÚNG: đọc a, b rồi in a + b.
const CODE_CORRECT = `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    cout << a + b;
    return 0;
}`;

// Code SAI: in a - b thay vì a + b -> sai kết quả.
const CODE_WRONG = `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    cout << a - b;
    return 0;
}`;

// Code LỖI CÚ PHÁP: thiếu dấu chấm phẩy -> không biên dịch được.
const CODE_COMPILE_ERROR = `#include <iostream>
using namespace std;
int main() {
    cout << "xin chao"
    return 0;
}`;

// Code LỖI RUNTIME: truy cập con trỏ null -> chương trình bị crash.
const CODE_RUNTIME_ERROR = `int main() {
    int* p = nullptr;
    return *p;
}`;

// Code CHẠY MÃI: vòng lặp vô hạn -> vượt thời gian cho phép (1 giây).
const CODE_INFINITE_LOOP = `int main() {
    while (true) {}
    return 0;
}`;

// Code ĐÚNG MỘT PHẦN: chỉ đúng khi a = 5 (test 1), sai ở 2 test còn lại.
const CODE_PARTIAL = `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    cout << (a == 5 ? a + b : 0);
    return 0;
}`;

test.describe('Chấm bài C++', () => {
  // Trước MỖI test: tạo sinh viên mới, đăng nhập, mở bài "Tổng Hai Số".
  test.beforeEach(async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await openProblem(page, 'Tổng Hai Số');
  });

  // ----------------------------------------------------------
  // TC-JUDGE-01 | Lớp: code đúng -> Accepted, 100%, cả 3 test Passed
  // ----------------------------------------------------------
  test('TC-JUDGE-01: code đúng ra Accepted 100%', async ({ page }) => {
    await writeCodeAndRun(page, CODE_CORRECT);

    await expect(page.getByRole('heading', { name: 'Accepted', exact: true })).toBeVisible(JUDGE_WAIT);
    await expect(page.getByText('100%', { exact: true })).toBeVisible();

    // Mở tab "Chi tiết": cả 3 test case phải Passed (kiểm tra vòng lặp chạy đủ 3 lần).
    await page.getByRole('tab', { name: 'Chi tiết' }).click();
    await expect(page.getByText('Passed', { exact: true })).toHaveCount(3);
  });

  // ----------------------------------------------------------
  // TC-JUDGE-02 | Lớp: sai kết quả -> Wrong Answer
  // ----------------------------------------------------------
  test('TC-JUDGE-02: code sai ra Wrong Answer', async ({ page }) => {
    await writeCodeAndRun(page, CODE_WRONG);

    await expect(page.getByRole('heading', { name: 'Wrong Answer', exact: true })).toBeVisible(JUDGE_WAIT);
  });

  // ----------------------------------------------------------
  // TC-JUDGE-03 | Lớp: lỗi biên dịch -> Compile Error
  // ----------------------------------------------------------
  test('TC-JUDGE-03: code lỗi cú pháp ra Compile Error', async ({ page }) => {
    await writeCodeAndRun(page, CODE_COMPILE_ERROR);

    await expect(page.getByRole('heading', { name: 'Compile Error', exact: true })).toBeVisible(JUDGE_WAIT);
  });

  // ----------------------------------------------------------
  // TC-JUDGE-04 | Lớp: chương trình crash -> Runtime Error
  // ----------------------------------------------------------
  test('TC-JUDGE-04: code crash ra Runtime Error', async ({ page }) => {
    await writeCodeAndRun(page, CODE_RUNTIME_ERROR);

    await expect(page.getByRole('heading', { name: 'Runtime Error', exact: true })).toBeVisible(JUDGE_WAIT);
  });

  // ----------------------------------------------------------
  // TC-JUDGE-05 | Lớp: chạy quá thời gian -> Time Limit Exceeded
  // ----------------------------------------------------------
  test('TC-JUDGE-05: vòng lặp vô hạn ra Time Limit Exceeded', async ({ page }) => {
    await writeCodeAndRun(page, CODE_INFINITE_LOOP);

    await expect(page.getByRole('heading', { name: 'Time Limit Exceeded', exact: true })).toBeVisible(JUDGE_WAIT);
  });

  // ----------------------------------------------------------
  // TC-JUDGE-06 | Loop / tính điểm: đúng 1 trên 3 test -> 33%
  // Điểm = làm tròn(số test đúng / tổng số test * 100).
  // ----------------------------------------------------------
  test('TC-JUDGE-06: đúng 1/3 test cho điểm 33%', async ({ page }) => {
    await writeCodeAndRun(page, CODE_PARTIAL);

    await expect(page.getByRole('heading', { name: 'Wrong Answer', exact: true })).toBeVisible(JUDGE_WAIT);
    await expect(page.getByText('33%', { exact: true })).toBeVisible();

    // Chi tiết: 1 test Passed và 2 test Failed.
    await page.getByRole('tab', { name: 'Chi tiết' }).click();
    await expect(page.getByText('Passed', { exact: true })).toHaveCount(1);
    await expect(page.getByText('Failed', { exact: true })).toHaveCount(2);
  });

  // ----------------------------------------------------------
  // TC-JUDGE-07 | Equivalence: nộp code rỗng bị từ chối ngay, không gọi chấm.
  // ----------------------------------------------------------
  test('TC-JUDGE-07: code rỗng bị từ chối', async ({ page }) => {
    // Chỉ chứa khoảng trắng và xuống dòng = coi như rỗng.
    await writeCodeAndRun(page, '   \n  ');

    await expect(page.getByText('Vui lòng nhập code')).toBeVisible();
    // Không có bảng kết quả nào hiện ra.
    await expect(page.getByRole('tab', { name: 'Chi tiết' })).toHaveCount(0);
  });

  // ----------------------------------------------------------
  // TC-JUDGE-08 | Sau khi sửa code sai thành đúng, nộp lại phải Accepted.
  // (kiểm tra luồng người dùng thật: nộp sai -> sửa -> nộp đúng)
  // ----------------------------------------------------------
  test('TC-JUDGE-08: nộp sai rồi sửa thành đúng ra Accepted', async ({ page }) => {
    await writeCodeAndRun(page, CODE_WRONG);
    await expect(page.getByRole('heading', { name: 'Wrong Answer', exact: true })).toBeVisible(JUDGE_WAIT);

    await writeCodeAndRun(page, CODE_CORRECT);
    await expect(page.getByRole('heading', { name: 'Accepted', exact: true })).toBeVisible(JUDGE_WAIT);
  });
});
