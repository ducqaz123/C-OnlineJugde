/**
 * ============================================================
 *  04-forgot-password.spec.ts  –  KIỂM THỬ "QUÊN MẬT KHẨU"
 * ============================================================
 *  Nhóm: Function | Mức: System | Hướng: Black-box
 *  Kỹ thuật: Boundary (độ dài OTP, mật khẩu) + Equivalence
 *
 *  Luồng của tính năng (OTP trong dự án là GIẢ LẬP, nhập 6 chữ số bất kỳ):
 *   1. Bấm "Quên mật khẩu?" -> hiện hộp thoại "Đặt lại mật khẩu"
 *   2. Nhập email -> bấm "Gửi OTP"
 *   3. Nhập OTP (6 số) + mật khẩu mới + xác nhận -> bấm "Đặt lại mật khẩu"
 *
 *  Chạy riêng:  npx playwright test e2e/04-forgot-password.spec.ts --headed --workers=1
 * ============================================================
 */
import { test, expect, type Page } from '@playwright/test';
import {
  FRONTEND_URL,
  createStudentViaApi,
  loginViaUi,
  expectStudentDashboard,
  uniqueEmail,
} from './helpers.ts';

/** Mở trang đăng nhập và bấm "Quên mật khẩu?" để hiện hộp thoại. Trả về hộp thoại để thao tác tiếp. */
async function openResetDialog(page: Page) {
  await page.goto(FRONTEND_URL);
  await page.getByRole('button', { name: 'Quên mật khẩu?' }).click();

  // "dialog" là hộp thoại nổi lên giữa màn hình.
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Đặt lại mật khẩu').first()).toBeVisible();
  return dialog;
}

/** Điền các ô trong hộp thoại. sendOtp = true thì bấm "Gửi OTP" trước khi gửi form. */
async function fillAndSubmit(
  page: Page,
  data: { email: string; otp: string; newPassword: string; confirm: string; sendOtp: boolean },
) {
  const dialog = page.getByRole('dialog');

  await dialog.locator('#reset-email').fill(data.email);
  if (data.sendOtp) {
    await dialog.getByRole('button', { name: 'Gửi OTP' }).click();
  }
  await dialog.locator('#otp').fill(data.otp);
  await dialog.locator('#new-password').fill(data.newPassword);
  await dialog.locator('#confirm-password').fill(data.confirm);

  // Nút gửi form cuối hộp thoại.
  await dialog.locator('button[type="submit"]').click();
}

test.describe('Quên mật khẩu', () => {
  // ----------------------------------------------------------
  // TC-FORGOT-01 | Luồng đúng: đặt lại thành công, mật khẩu cũ hết tác dụng.
  // ----------------------------------------------------------
  test('TC-FORGOT-01: đặt lại mật khẩu thành công', async ({ page, request }) => {
    const student = await createStudentViaApi(request);

    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: student.email,
      otp: '123456',
      newPassword: 'matkhaumoi99',
      confirm: 'matkhaumoi99',
      sendOtp: true,
    });
    await expect(page.getByText('Đặt lại mật khẩu thành công')).toBeVisible();

    // Kiểm tra mật khẩu MỚI đăng nhập được.
    await loginViaUi(page, student.email, 'matkhaumoi99');
    await expectStudentDashboard(page);
  });

  test('TC-FORGOT-02: sau khi đặt lại, mật khẩu cũ không còn đăng nhập được', async ({ page, request }) => {
    const student = await createStudentViaApi(request);

    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: student.email,
      otp: '123456',
      newPassword: 'matkhaumoi99',
      confirm: 'matkhaumoi99',
      sendOtp: true,
    });
    await expect(page.getByText('Đặt lại mật khẩu thành công')).toBeVisible();

    // Thử đăng nhập bằng mật khẩu CŨ -> phải thất bại.
    await loginViaUi(page, student.email, student.password);
    await expect(page.getByText('Email hoặc mật khẩu không đúng')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-FORGOT-03 | Quên bấm "Gửi OTP" mà đã gửi form.
  // ----------------------------------------------------------
  test('TC-FORGOT-03: chưa gửi OTP thì không đặt lại được', async ({ page, request }) => {
    const student = await createStudentViaApi(request);

    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: student.email,
      otp: '123456',
      newPassword: 'matkhaumoi99',
      confirm: 'matkhaumoi99',
      sendOtp: false, // CỐ TÌNH không bấm "Gửi OTP"
    });

    await expect(page.getByText('Vui lòng gửi mã OTP trước')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-FORGOT-04 | Boundary: OTP phải ĐÚNG 6 chữ số -> 5 chữ số là dưới biên.
  // ----------------------------------------------------------
  test('TC-FORGOT-04: OTP 5 chữ số (dưới biên) bị từ chối', async ({ page, request }) => {
    const student = await createStudentViaApi(request);

    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: student.email,
      otp: '12345',
      newPassword: 'matkhaumoi99',
      confirm: 'matkhaumoi99',
      sendOtp: true,
    });

    await expect(page.getByText('Mã OTP phải có 6 chữ số')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-FORGOT-05 | Equivalence: OTP có chữ cái (không phải toàn số).
  // ----------------------------------------------------------
  test('TC-FORGOT-05: OTP chứa chữ cái bị từ chối', async ({ page, request }) => {
    const student = await createStudentViaApi(request);

    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: student.email,
      otp: '12ab56',
      newPassword: 'matkhaumoi99',
      confirm: 'matkhaumoi99',
      sendOtp: true,
    });

    await expect(page.getByText('Mã OTP chỉ được chứa số')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-FORGOT-06 | Boundary: mật khẩu mới 5 ký tự (dưới biên 6).
  // ----------------------------------------------------------
  test('TC-FORGOT-06: mật khẩu mới 5 ký tự bị từ chối', async ({ page, request }) => {
    const student = await createStudentViaApi(request);

    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: student.email,
      otp: '123456',
      newPassword: '12345',
      confirm: '12345',
      sendOtp: true,
    });

    await expect(page.getByText('Mật khẩu phải có ít nhất 6 ký tự')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-FORGOT-07 | Equivalence: mật khẩu xác nhận không khớp.
  // ----------------------------------------------------------
  test('TC-FORGOT-07: mật khẩu xác nhận không khớp bị từ chối', async ({ page, request }) => {
    const student = await createStudentViaApi(request);

    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: student.email,
      otp: '123456',
      newPassword: 'matkhaumoi99',
      confirm: 'khacnhau123',
      sendOtp: true,
    });

    await expect(page.getByText('Mật khẩu xác nhận không khớp')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-FORGOT-08 | Equivalence: email chưa đăng ký.
  // ----------------------------------------------------------
  test('TC-FORGOT-08: email không tồn tại bị từ chối', async ({ page }) => {
    await openResetDialog(page);
    await fillAndSubmit(page, {
      email: uniqueEmail('khongtontai'),
      otp: '123456',
      newPassword: 'matkhaumoi99',
      confirm: 'matkhaumoi99',
      sendOtp: true,
    });

    await expect(page.getByText('Email không tồn tại trong hệ thống')).toBeVisible();
  });
});
