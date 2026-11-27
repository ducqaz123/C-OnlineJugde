/**
 * ============================================================
 *  05-change-password.spec.ts  –  KIỂM THỬ "ĐỔI MẬT KHẨU" (trang Cài đặt)
 * ============================================================
 *  Nhóm: Function | Mức: System | Hướng: Black-box
 *  Kỹ thuật: Decision Table (thứ tự kiểm tra lỗi), Boundary, Equivalence
 *
 *  Trang Cài đặt kiểm tra theo THỨ TỰ:
 *   1) Có ô nào trống không?              -> "Vui lòng điền đầy đủ thông tin"
 *   2) Mật khẩu mới có khớp xác nhận?     -> "...không khớp"
 *   3) Mật khẩu mới >= 6 ký tự?           -> "...ít nhất 6 ký tự"
 *   4) Mật khẩu mới khác mật khẩu cũ?     -> "...không được trùng..."
 *   5) Mật khẩu hiện tại đúng không?      -> hỏi backend
 *
 *  Chạy riêng:  npx playwright test e2e/05-change-password.spec.ts --headed --workers=1
 * ============================================================
 */
import { test, expect, type Page } from '@playwright/test';
import {
  loginAsNewStudent,
  clickUserMenuItem,
  loginViaUi,
  expectStudentDashboard,
  DEFAULT_PASSWORD,
} from './helpers.ts';

/** Mở trang Cài đặt qua menu tài khoản. */
async function openSettings(page: Page) {
  await clickUserMenuItem(page, 'Cài đặt');
  await expect(page.locator('#current-password')).toBeVisible();
}

/** Điền form đổi mật khẩu và bấm nút "Đổi mật khẩu". */
async function submitChange(page: Page, current: string, next: string, confirm: string) {
  await page.locator('#current-password').fill(current);
  await page.locator('#new-password').fill(next);
  await page.locator('#confirm-password').fill(confirm);
  await page.getByRole('button', { name: 'Đổi mật khẩu' }).click();
}

test.describe('Đổi mật khẩu', () => {
  // ----------------------------------------------------------
  // TC-CHPW-01 | Luồng đúng: đổi thành công, đăng nhập lại bằng mật khẩu mới.
  // ----------------------------------------------------------
  test('TC-CHPW-01: đổi mật khẩu thành công', async ({ page, request }) => {
    const student = await loginAsNewStudent(page, request);
    await openSettings(page);

    await submitChange(page, student.password, 'matkhaumoi99', 'matkhaumoi99');
    await expect(page.getByText('Đổi mật khẩu thành công')).toBeVisible();

    // Đăng nhập lại bằng mật khẩu MỚI (loginViaUi tự mở lại trang nên phiên cũ bị bỏ).
    await loginViaUi(page, student.email, 'matkhaumoi99');
    await expectStudentDashboard(page);
  });

  // ----------------------------------------------------------
  // TC-CHPW-02 | Equivalence: nhập sai mật khẩu hiện tại.
  // ----------------------------------------------------------
  test('TC-CHPW-02: sai mật khẩu hiện tại bị từ chối', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await openSettings(page);

    await submitChange(page, 'saimatkhau', 'matkhaumoi99', 'matkhaumoi99');
    await expect(page.getByText('Mật khẩu hiện tại không đúng')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-CHPW-03 | Equivalence: để trống tất cả.
  // ----------------------------------------------------------
  test('TC-CHPW-03: để trống các ô bị từ chối', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await openSettings(page);

    await page.getByRole('button', { name: 'Đổi mật khẩu' }).click();
    await expect(page.getByText('Vui lòng điền đầy đủ thông tin')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-CHPW-04 | Equivalence: xác nhận không khớp.
  // ----------------------------------------------------------
  test('TC-CHPW-04: xác nhận mật khẩu không khớp bị từ chối', async ({ page, request }) => {
    const student = await loginAsNewStudent(page, request);
    await openSettings(page);

    await submitChange(page, student.password, 'matkhaumoi99', 'khacnhau123');
    await expect(page.getByText('Mật khẩu mới và xác nhận mật khẩu không khớp')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-CHPW-05 | Boundary: mật khẩu mới 5 ký tự (dưới biên).
  // ----------------------------------------------------------
  test('TC-CHPW-05: mật khẩu mới 5 ký tự bị từ chối', async ({ page, request }) => {
    const student = await loginAsNewStudent(page, request);
    await openSettings(page);

    await submitChange(page, student.password, '12345', '12345');
    await expect(page.getByText('Mật khẩu mới phải có ít nhất 6 ký tự')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-CHPW-06 | Boundary: mật khẩu mới đúng 6 ký tự (đúng biên) -> thành công.
  // ----------------------------------------------------------
  test('TC-CHPW-06: mật khẩu mới đúng 6 ký tự được chấp nhận', async ({ page, request }) => {
    const student = await loginAsNewStudent(page, request);
    await openSettings(page);

    await submitChange(page, student.password, 'abcdef', 'abcdef');
    await expect(page.getByText('Đổi mật khẩu thành công')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-CHPW-07 | Equivalence: mật khẩu mới trùng mật khẩu hiện tại.
  // ----------------------------------------------------------
  test('TC-CHPW-07: mật khẩu mới trùng mật khẩu cũ bị từ chối', async ({ page, request }) => {
    await loginAsNewStudent(page, request);
    await openSettings(page);

    await submitChange(page, DEFAULT_PASSWORD, DEFAULT_PASSWORD, DEFAULT_PASSWORD);
    await expect(page.getByText('Mật khẩu mới không được trùng với mật khẩu hiện tại')).toBeVisible();
  });
});
