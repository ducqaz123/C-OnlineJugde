/**
 * ============================================================
 *  03-logout.spec.ts  –  KIỂM THỬ CHỨC NĂNG ĐĂNG XUẤT
 * ============================================================
 *  Nhóm: Function | Mức: System | Hướng: Black-box | Kỹ thuật: Equivalence
 *
 *  Chạy riêng:  npx playwright test e2e/03-logout.spec.ts --headed --workers=1
 * ============================================================
 */
import { test, expect } from '@playwright/test';
import {
  loginAsNewStudent,
  clickUserMenuItem,
  createStudentViaApi,
  loginViaUi,
  expectStudentDashboard,
} from './helpers.ts';

test.describe('Đăng xuất', () => {
  // ----------------------------------------------------------
  // TC-LOGOUT-01: đăng xuất xong quay về form đăng nhập, mất trang chủ.
  // ----------------------------------------------------------
  test('TC-LOGOUT-01: đăng xuất quay về trang đăng nhập', async ({ page, request }) => {
    // Chuẩn bị: đã đăng nhập (hàm này tự tạo sinh viên + đăng nhập).
    await loginAsNewStudent(page, request);

    // Thao tác: mở menu tài khoản -> bấm "Đăng xuất".
    await clickUserMenuItem(page, 'Đăng xuất');

    // Kết quả: thấy lại form đăng nhập, không còn thấy trang chủ học sinh.
    await expect(page.locator('#login-email')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Bảng điều khiển học sinh' })).toHaveCount(0);
  });

  // ----------------------------------------------------------
  // TC-LOGOUT-02: sau khi đăng xuất vẫn đăng nhập lại được.
  // ----------------------------------------------------------
  test('TC-LOGOUT-02: đăng xuất rồi đăng nhập lại thành công', async ({ page, request }) => {
    const student = await createStudentViaApi(request);
    await loginViaUi(page, student.email, student.password);
    await expectStudentDashboard(page);

    await clickUserMenuItem(page, 'Đăng xuất');
    await expect(page.locator('#login-email')).toBeVisible();

    // Đăng nhập lại bằng cùng tài khoản.
    await loginViaUi(page, student.email, student.password);
    await expectStudentDashboard(page);
  });
});
