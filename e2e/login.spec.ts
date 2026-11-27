/**
 * ============================================================
 *  02-login.spec.ts  –  KIỂM THỬ CHỨC NĂNG ĐĂNG NHẬP
 * ============================================================
 *  Nhóm: Function | Mức: System | Hướng: Black-box
 *  Kỹ thuật chính: Decision Table (bảng quyết định) + Equivalence
 *
 *  Chạy riêng file này:
 *   npx playwright test e2e/02-login.spec.ts --headed --workers=1
 * ============================================================
 */
import { test, expect } from '@playwright/test';
import {
  FRONTEND_URL,
  ADMIN,
  createStudentViaApi,
  loginViaUi,
  expectAdminDashboard,
  expectStudentDashboard,
  uniqueEmail,
} from './helpers.ts';

test.describe('Đăng nhập', () => {
  // ----------------------------------------------------------
  // TC-LOGIN-01 | Equivalence (tài khoản hợp lệ – admin)
  // ----------------------------------------------------------
  test('TC-LOGIN-01: admin đăng nhập đúng email + mật khẩu', async ({ page }) => {
    await loginViaUi(page, ADMIN.email, ADMIN.password);
    await expectAdminDashboard(page);
  });

  // ----------------------------------------------------------
  // TC-LOGIN-02 | Equivalence
  // Giao diện cho phép gõ "admin" thay cho email đầy đủ.
  // ----------------------------------------------------------
  test('TC-LOGIN-02: gõ "admin" thay cho email vẫn đăng nhập được', async ({ page }) => {
    await loginViaUi(page, 'admin', ADMIN.password);
    await expectAdminDashboard(page);
  });

  // ----------------------------------------------------------
  // TC-LOGIN-03 | Equivalence (tài khoản hợp lệ – sinh viên)
  // ----------------------------------------------------------
  test('TC-LOGIN-03: sinh viên đăng nhập thành công', async ({ page, request }) => {
    const student = await createStudentViaApi(request);
    await loginViaUi(page, student.email, student.password);
    await expectStudentDashboard(page);
  });

  // ----------------------------------------------------------
  // TC-LOGIN-04 | Equivalence
  // Email viết HOA toàn bộ vẫn đăng nhập được (email không phân biệt hoa/thường).
  // ----------------------------------------------------------
  test('TC-LOGIN-04: email viết hoa vẫn đăng nhập được', async ({ page, request }) => {
    const student = await createStudentViaApi(request);
    await loginViaUi(page, student.email.toUpperCase(), student.password);
    await expectStudentDashboard(page);
  });

  // ----------------------------------------------------------
  // TC-LOGIN-05 | Equivalence (thiếu dữ liệu bắt buộc)
  // Để trống cả hai ô rồi bấm Đăng nhập -> trình duyệt chặn, không vào được.
  // ----------------------------------------------------------
  test('TC-LOGIN-05: để trống email và mật khẩu thì không đăng nhập được', async ({ page }) => {
    await page.goto(FRONTEND_URL);
    await page.locator('form button[type="submit"]').click();

    const isMissing = await page
      .locator('#login-email')
      .evaluate((el) => (el as HTMLInputElement).validity.valueMissing);
    expect(isMissing).toBe(true);

    // Vẫn ở trang đăng nhập (ô email vẫn hiện).
    await expect(page.locator('#login-email')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-LOGIN-06..09 | Kỹ thuật: DECISION TABLE (bảng quyết định)
  //
  //   Hai điều kiện: [Email có tồn tại?] x [Mật khẩu đúng?]
  //
  //   | Email tồn tại | Mật khẩu đúng | Kết quả mong đợi       |
  //   |---------------|---------------|------------------------|
  //   | Có            | Đúng          | Đăng nhập thành công   |
  //   | Có            | Sai           | Báo lỗi                |
  //   | Không         | (bất kỳ)      | Báo lỗi                |
  //
  //  Ta dùng vòng lặp qua một MẢNG các trường hợp để mỗi dòng của bảng
  //  trở thành một test riêng trong báo cáo.
  // ----------------------------------------------------------
  const decisionTable = [
    { id: 'TC-LOGIN-06', emailExists: true,  passwordRight: true,  expectSuccess: true  },
    { id: 'TC-LOGIN-07', emailExists: true,  passwordRight: false, expectSuccess: false },
    { id: 'TC-LOGIN-08', emailExists: false, passwordRight: true,  expectSuccess: false },
    { id: 'TC-LOGIN-09', emailExists: false, passwordRight: false, expectSuccess: false },
  ];

  for (const row of decisionTable) {
    test(`${row.id}: bảng quyết định – email ${row.emailExists ? 'có' : 'không'} tồn tại, mật khẩu ${
      row.passwordRight ? 'đúng' : 'sai'
    }`, async ({ page, request }) => {
      // Chuẩn bị tài khoản thật (dùng khi "email tồn tại").
      const student = await createStudentViaApi(request);

      // Chọn email/mật khẩu để gõ vào theo từng dòng của bảng.
      const emailToType = row.emailExists ? student.email : uniqueEmail('khongtontai');
      const passwordToType = row.passwordRight ? student.password : 'sai-mat-khau';

      await loginViaUi(page, emailToType, passwordToType);

      if (row.expectSuccess) {
        await expectStudentDashboard(page);
      } else {
        // Thất bại: hiện thông báo lỗi và KHÔNG vào được trang chủ.
        await expect(page.getByText('Email hoặc mật khẩu không đúng')).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Bảng điều khiển học sinh' })).toHaveCount(0);
      }
    });
  }
});
