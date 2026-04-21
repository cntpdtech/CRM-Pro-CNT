// Script kiểm tra và cấp quyền admin
const readline = require('readline');
const bcrypt = require('bcryptjs');
const db = require('./src/config/db');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function main() {
  console.log('\n=== QUẢN LÝ USER & ADMIN ===\n');

  // Hiển thị danh sách users
  const users = await db.query('SELECT id, username, name, role FROM users ORDER BY id');
  console.log('Danh sách users hiện tại:');
  console.table(users.rows);

  rl.question('\nChọn hành động:\n1. Cấp quyền admin cho user\n2. Tạo user admin mới\n3. Reset password admin\n4. Thoát\n\nNhập số (1-4): ', async (choice) => {
    try {
      switch(choice) {
        case '1':
          rl.question('Nhập username cần cấp quyền admin: ', async (username) => {
            await db.query('UPDATE users SET role = $1 WHERE username = $2', ['admin', username]);
            console.log(`✓ Đã cấp quyền admin cho user: ${username}`);
            rl.close();
            process.exit(0);
          });
          break;

        case '2':
          rl.question('Nhập username mới: ', (username) => {
            rl.question('Nhập password: ', async (password) => {
              rl.question('Nhập tên hiển thị: ', async (name) => {
                const hashedPassword = await bcrypt.hash(password, 10);
                await db.query(
                  'INSERT INTO users (username, password, name, role) VALUES ($1, $2, $3, $4)',
                  [username, hashedPassword, name, 'admin']
                );
                console.log(`✓ Đã tạo user admin: ${username}`);
                rl.close();
                process.exit(0);
              });
            });
          });
          break;

        case '3':
          rl.question('Nhập password mới cho admin: ', async (password) => {
            const hashedPassword = await bcrypt.hash(password, 10);
            await db.query('UPDATE users SET password = $1 WHERE username = $2', [hashedPassword, 'admin']);
            console.log('✓ Đã reset password cho admin');
            console.log('Username: admin');
            console.log(`Password: ${password}`);
            rl.close();
            process.exit(0);
          });
          break;

        case '4':
          console.log('Thoát...');
          rl.close();
          process.exit(0);
          break;

        default:
          console.log('Lựa chọn không hợp lệ');
          rl.close();
          process.exit(1);
      }
    } catch (error) {
      console.error('Lỗi:', error.message);
      rl.close();
      process.exit(1);
    }
  });
}

main().catch(err => {
  console.error('Lỗi:', err);
  process.exit(1);
});
