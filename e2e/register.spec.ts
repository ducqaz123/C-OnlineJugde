/**
 * ============================================================
 *  01-register.spec.ts  –  KIỂM THỬ CHỨC NĂNG ĐĂNG KÝ
 * ============================================================
 *  Nhóm (Group)     : Function
 *  Mức (Level)      : System (chạy cả frontend + backend)
 *  Hướng (Approach) : Black-box (chỉ nhập vào và xem kết quả, không đọc code)
 *
 *  Điều kiện trước khi chạy:
 *   - Backend đang chạy (cổng 4000)   : cd backend  ->  npm start
 *   - Frontend đang chạy (cổng 3000)  : npm run dev
 *
 *  Cách chạy riêng file này (có mở trình duyệt để xem):
 *   npx playwright test e2e/01-register.spec.ts --headed --workers=1
 * ============================================================
 */
import { test, expect, type Page } from '@playwright/test';
import {
  FRONTEND_URL,
  uniqueEmail,
  createStudentViaApi,
  loginViaUi,
  expectStudentDashboard,
} from './helpers.ts';

/** Mở trang web và chuyển sang tab "Đăng ký". */
async function openRegisterTab(page: Page) {
  await page.goto(FRONTEND_URL);
  await page.getByRole('tab', { name: 'Đăng ký' }).click();
}

/** Điền 3 ô của form đăng ký rồi bấm nút Đăng ký. */
async function submitRegister(page: Page, data: { name: string; email: string; password: string }) {
  await page.locator('#register-name').fill(data.name);
  await page.locator('#register-email').fill(data.email);
  await page.locator('#register-password').fill(data.password);
  await page.locator('form button[type="submit"]').click();
}

// test.describe = gom các test cùng chủ đề thành một nhóm cho dễ đọc báo cáo.
test.describe('Đăng ký tài khoản', () => {
  // ----------------------------------------------------------
  // TC-REG-01 | Kỹ thuật: Equivalence (lớp dữ liệu hợp lệ)
  // Đăng ký đúng thông tin -> thành công, rồi dùng tài khoản đó đăng nhập được.
  // ----------------------------------------------------------
  test('TC-REG-01: đăng ký hợp lệ thành công và đăng nhập được', async ({ page }) => {
    const email = uniqueEmail();

    // Bước 1: mở tab Đăng ký và điền thông tin hợp lệ.
    await openRegisterTab(page);
    await submitRegister(page, { name: 'Nguyen Van A', email, password: '123456' });

    // Bước 2: kiểm tra có thông báo thành công.
    await expect(page.getByText('Đăng ký thành công')).toBeVisible();

    // Bước 3: sau ~0.5 giây web tự chuyển về tab Đăng nhập (ô email đăng nhập hiện ra).
    await expect(page.locator('#login-email')).toBeVisible();

    // Bước 4: đăng nhập bằng chính tài khoản vừa tạo -> phải vào được trang học sinh.
    await loginViaUi(page, email, '123456');
    await expectStudentDashboard(page);
  });

  // ----------------------------------------------------------
  // TC-REG-02 | Kỹ thuật: Equivalence (lớp dữ liệu không hợp lệ: trùng email)
  // ----------------------------------------------------------
  test('TC-REG-02: đăng ký trùng email bị từ chối', async ({ page, request }) => {
    // Chuẩn bị: tạo trước 1 tài khoản bằng API.
    const existing = await createStudentViaApi(request);

    // Thao tác: đăng ký lại bằng đúng email đó trên giao diện.
    await openRegisterTab(page);
    await submitRegister(page, { name: 'Nguoi Khac', email: existing.email, password: '123456' });

    // Kết quả mong đợi: hiện lỗi trùng email.
    await expect(page.getByText('Email đã tồn tại trong hệ thống')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-REG-03 | Kỹ thuật: Equivalence
  // Email chỉ khác hoa/thường vẫn tính là TRÙNG (a@x.com và A@X.com là một).
  // ----------------------------------------------------------
  test('TC-REG-03: email khác hoa/thường vẫn bị coi là trùng', async ({ page, request }) => {
    const existing = await createStudentViaApi(request);

    await openRegisterTab(page);
    await submitRegister(page, {
      name: 'Nguoi Khac',
      email: existing.email.toUpperCase(), // viết hoa toàn bộ email
      password: '123456',
    });

    await expect(page.getByText('Email đã tồn tại trong hệ thống')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-REG-04 | Kỹ thuật: Boundary (giá trị biên – ngay DƯỚI biên)
  // Quy tắc: mật khẩu tối thiểu 6 ký tự -> 5 ký tự phải bị từ chối.
  // ----------------------------------------------------------
  test('TC-REG-04: mật khẩu 5 ký tự (dưới biên) bị từ chối', async ({ page }) => {
    await openRegisterTab(page);
    await submitRegister(page, { name: 'Nguyen Van A', email: uniqueEmail(), password: '12345' });

    await expect(page.getByText('Mật khẩu phải có ít nhất 6 ký tự')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-REG-05 | Kỹ thuật: Boundary (đúng BIÊN)
  // Mật khẩu đúng 6 ký tự -> được chấp nhận.
  // ----------------------------------------------------------
  test('TC-REG-05: mật khẩu đúng 6 ký tự (đúng biên) được chấp nhận', async ({ page }) => {
    await openRegisterTab(page);
    await submitRegister(page, { name: 'Nguyen Van A', email: uniqueEmail(), password: '123456' });

    await expect(page.getByText('Đăng ký thành công')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-REG-06 | Kỹ thuật: Equivalence (thiếu dữ liệu bắt buộc)
  // Bỏ trống ô Họ tên -> trình duyệt chặn, không gửi form.
  // ----------------------------------------------------------
  test('TC-REG-06: bỏ trống họ tên thì không đăng ký được', async ({ page }) => {
    await openRegisterTab(page);

    // Chỉ điền email + mật khẩu, CỐ TÌNH bỏ trống họ tên.
    await page.locator('#register-email').fill(uniqueEmail());
    await page.locator('#register-password').fill('123456');
    await page.locator('form button[type="submit"]').click();

    // Ô họ tên được đánh dấu bắt buộc (required) nên trình duyệt báo "thiếu giá trị".
    const isMissing = await page
      .locator('#register-name')
      .evaluate((el) => (el as HTMLInputElement).validity.valueMissing);
    expect(isMissing).toBe(true);

    // Và tuyệt đối không có thông báo đăng ký thành công.
    await expect(page.getByText('Đăng ký thành công')).toHaveCount(0);
  });
});
