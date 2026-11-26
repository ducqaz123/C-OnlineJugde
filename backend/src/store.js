// Lưu dữ liệu trong bộ nhớ (tắt server là mất). Đủ cho mục đích test local.
const bcrypt = require('bcryptjs');

const users = new Map(); // email (chữ thường) -> user
let nextUserId = 1;

function seedAdmin() {
  users.set('admin@codelab.vn', {
    id: 'admin1',
    name: 'Admin',
    email: 'admin@codelab.vn',
    role: 'admin',
    passwordHash: bcrypt.hashSync('123456', 8),
  });
}
seedAdmin();

function createUser({ email, name, role, passwordHash }) {
  const user = { id: 'user_' + nextUserId++, name, email, role, passwordHash };
  users.set(email.toLowerCase(), user);
  return user;
}

const findByEmail = (email) => users.get(String(email).toLowerCase());

// Dùng trong test để đưa dữ liệu về trạng thái ban đầu
function reset() {
  users.clear();
  nextUserId = 1;
  seedAdmin();
}

module.exports = { users, createUser, findByEmail, reset };
