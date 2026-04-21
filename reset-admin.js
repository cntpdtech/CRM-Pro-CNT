// Reset password admin
const bcrypt = require('bcryptjs');
const db = require('./src/config/db');

async function resetAdmin() {
  const newPassword = process.env.ADMIN_PASSWORD || 'change-me-admin-password';
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await db.query('UPDATE users SET password_hash = $1 WHERE username = $2', [hashedPassword, 'admin']);

  console.log('\n✓ Đã reset password cho admin');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Username: admin');
  console.log('Password:', newPassword);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  process.exit(0);
}

resetAdmin().catch(err => {
  console.error('Lỗi:', err.message);
  process.exit(1);
});
