/**
 * ============================================================
 *  helpers.ts  –  CÁC HÀM DÙNG CHUNG CHO MỌI FILE TEST
 * ============================================================
 *
 *  Vì sao cần file này?
 *  Nhiều test phải làm cùng một việc (đăng nhập, mở bài tập...).
 *  Thay vì chép lại code ở mọi nơi, ta viết MỘT lần ở đây rồi import.
 *
 *  ---- TỪ ĐIỂN PLAYWRIGHT (đọc một lần cho quen) ----
 *  page                    : một tab trình duyệt do Playwright điều khiển
 *  page.goto(url)          : mở một địa chỉ web
 *  page.locator('#abc')    : tìm phần tử theo CSS ('#abc' = phần tử có id="abc")
 *  page.getByRole(...)     : tìm phần tử theo "vai trò" (button, heading, tab...)
 *  page.getByText('...')   : tìm phần tử chứa đoạn chữ này
 *  .fill('chữ')            : gõ chữ vào ô nhập (xóa chữ cũ trước)
 *  .click()                : bấm chuột
 *  expect(x).toBeVisible() : KHẲNG ĐỊNH x đang hiện trên màn hình
 *                            (Playwright tự đợi tối đa vài giây nếu chưa hiện)
 *  request                 : công cụ gọi API trực tiếp, KHÔNG qua giao diện
 *                            (dùng để chuẩn bị dữ liệu nhanh, ví dụ tạo tài khoản)
 * ============================================================
 */
import { expect, type Page, type APIRequestContext } from '@playwright/test';

// Địa chỉ frontend (trang web) và backend (server) khi chạy local.
export const FRONTEND_URL = 'http://localhost:3000';
export const BACKEND_URL = 'http://localhost:4000';

// Tài khoản admin có sẵn trong backend (xem backend/src/store.js).
export const ADMIN = { email: 'admin@codelab.vn', password: '123456' };

// Mật khẩu và tên mặc định cho các tài khoản sinh viên tạo trong lúc test.
export const DEFAULT_PASSWORD = '123456';
export const STUDENT_NAME = 'Sinh Vien Test';

/**
 * Tạo email KHÔNG TRÙNG mỗi lần gọi.
 * Backend lưu tài khoản trong RAM nên nếu chạy test nhiều lần mà dùng
 * cùng một email thì lần sau sẽ báo "Email đã tồn tại".
 * => Ta ghép thêm thời gian + số ngẫu nhiên để mỗi email là duy nhất.
 */
export function uniqueEmail(prefix = 'sv'): string {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}@test.com`;
}

/**
 * Tạo nhanh 1 tài khoản sinh viên bằng API (không mở giao diện).
 * Nhanh hơn nhiều so với việc gõ vào form đăng ký.
 * Trả về email/mật khẩu/tên để test dùng đăng nhập.
 */
export async function createStudentViaApi(
  request: APIRequestContext,
  options: { email?: string; password?: string; name?: string } = {},
) {
  const email = options.email ?? uniqueEmail();
  const password = options.password ?? DEFAULT_PASSWORD;
  const name = options.name ?? STUDENT_NAME;

  const res = await request.post(`${BACKEND_URL}/api/auth/register`, {
    data: { email, password, name, role: 'student' },
  });
  // Nếu bước chuẩn bị này hỏng thì báo rõ để biết backend chưa chạy.
  expect(res.status(), 'Tạo tài khoản qua API phải trả về 201 (backend đã chạy chưa?)').toBe(201);

  return { email, password, name };
}

/**
 * Đăng nhập bằng giao diện: mở web, gõ email + mật khẩu, bấm nút Đăng nhập.
 * (Chỉ thực hiện thao tác, KHÔNG kiểm tra kết quả – để test tự kiểm tra.)
 */
export async function loginViaUi(page: Page, email: string, password: string) {
  await page.goto(FRONTEND_URL);
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill(password);
  // 'form button[type="submit"]' = nút gửi form (nút Đăng nhập)
  await page.locator('form button[type="submit"]').click();
}

/** Khẳng định đã đăng nhập thành công với tài khoản SINH VIÊN (thấy trang chủ học sinh). */
export async function expectStudentDashboard(page: Page) {
  await expect(page.getByRole('heading', { name: 'Bảng điều khiển học sinh' })).toBeVisible();
}

/** Khẳng định đã đăng nhập thành công với tài khoản ADMIN. */
export async function expectAdminDashboard(page: Page) {
  await expect(page.getByRole('heading', { name: 'Tổng quan hệ thống' })).toBeVisible();
}

/** Tạo sẵn 1 sinh viên bằng API rồi đăng nhập bằng giao diện. Dùng cho test cần "đã đăng nhập". */
export async function loginAsNewStudent(page: Page, request: APIRequestContext) {
  const student = await createStudentViaApi(request);
  await loginViaUi(page, student.email, student.password);
  await expectStudentDashboard(page);
  return student;
}

/** Bấm vào mục "Bài tập" trên menu bên trái để mở danh sách bài tập. */
export async function goToProblems(page: Page) {
  // Menu bên trái nằm trong thẻ <nav>; ta bấm vào chữ "Bài tập" trong đó.
  await page.locator('nav').getByText('Bài tập', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Danh sách bài tập' })).toBeVisible();
}

/** Vào danh sách bài tập rồi bấm mở 1 bài theo tên. */
export async function openProblem(page: Page, title: string) {
  await goToProblems(page);
  // Mỗi bài trong danh sách có tiêu đề là thẻ <h3>.
  await page.getByRole('heading', { name: title, exact: true }).click();
  // Mở xong sẽ thấy nút "Chạy code" của trang làm bài.
  await expect(page.getByRole('button', { name: 'Chạy code' })).toBeVisible();
}

/**
 * Dán code vào khung soạn thảo và bấm "Chạy code".
 * Dùng .fill() thay vì gõ từng phím, vì khung code của dự án tự động thêm
 * dấu đóng ngoặc khi gõ phím, sẽ làm code bị sai.
 */
export async function writeCodeAndRun(page: Page, code: string) {
  await page.locator('textarea').first().fill(code);
  await page.getByRole('button', { name: 'Chạy code' }).click();
}

/** Mở menu tài khoản (góc phải trên) rồi bấm 1 mục trong menu, ví dụ 'Đăng xuất', 'Cài đặt'. */
export async function clickUserMenuItem(page: Page, itemName: string) {
  // Nút mở menu chứa tên người dùng. Dùng regex để khớp một phần chữ.
  await page.getByRole('button', { name: new RegExp(STUDENT_NAME) }).click();
  await page.getByRole('menuitem', { name: itemName }).click();
}
