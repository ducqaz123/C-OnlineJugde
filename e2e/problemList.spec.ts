/**
 * ============================================================
 *  06-problem-list.spec.ts  –  KIỂM THỬ DANH SÁCH & TÌM KIẾM BÀI TẬP
 * ============================================================
 *  Nhóm: Function | Mức: System | Hướng: Black-box
 *  Kỹ thuật: Equivalence (có kết quả / không có kết quả)
 *
 *  Chạy riêng:  npx playwright test e2e/06-problem-list.spec.ts --headed --workers=1
 * ============================================================
 */
import { test, expect } from '@playwright/test';
import { loginAsNewStudent, goToProblems, openProblem } from './helpers.ts';

test.describe('Danh sách bài tập', () => {
  // ----------------------------------------------------------
  // TC-PROB-01: sinh viên thấy danh sách bài tập công khai.
  // ----------------------------------------------------------
  test('TC-PROB-01: hiển thị danh sách bài tập', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await goToProblems(page);

    // Các bài mẫu có sẵn trong dự án phải xuất hiện.
    await expect(page.getByRole('heading', { name: 'Tổng Hai Số', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hiệu Hai Số', exact: true })).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-PROB-02 | Equivalence (từ khóa CÓ kết quả)
  // Gõ tên bài vào ô tìm kiếm -> chỉ còn bài khớp, các bài khác biến mất.
  // ----------------------------------------------------------
  test('TC-PROB-02: tìm kiếm theo tên bài', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await goToProblems(page);

    await page.getByPlaceholder('Tìm kiếm bài tập...').fill('Hiệu Hai Số');

    await expect(page.getByRole('heading', { name: 'Hiệu Hai Số', exact: true })).toBeVisible();
    // Bài không khớp từ khóa phải biến mất.
    await expect(page.getByRole('heading', { name: 'Tổng Hai Số', exact: true })).toHaveCount(0);
  });

  // ----------------------------------------------------------
  // TC-PROB-03 | Equivalence (từ khóa KHÔNG có kết quả)
  // ----------------------------------------------------------
  test('TC-PROB-03: tìm kiếm không có kết quả', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await goToProblems(page);

    await page.getByPlaceholder('Tìm kiếm bài tập...').fill('zzz-khong-co-bai-nao');

    // Mỗi bài có 1 tiêu đề <h3>; không khớp thì không còn tiêu đề nào.
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(0);
  });

  // ----------------------------------------------------------
  // TC-PROB-04 | Equivalence (tìm không phân biệt hoa/thường)
  // ----------------------------------------------------------
  test('TC-PROB-04: tìm kiếm không phân biệt hoa thường', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await goToProblems(page);

    await page.getByPlaceholder('Tìm kiếm bài tập...').fill('TỔNG HAI SỐ');
    await expect(page.getByRole('heading', { name: 'Tổng Hai Số', exact: true })).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-PROB-05: bấm vào 1 bài -> mở trang làm bài (có nút "Chạy code").
  // ----------------------------------------------------------
  test('TC-PROB-05: mở chi tiết một bài tập', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await openProblem(page, 'Tổng Hai Số'); // hàm này đã kiểm tra thấy nút "Chạy code"
    await expect(page.getByRole('tab', { name: 'Làm bài' })).toBeVisible();
  });
});
