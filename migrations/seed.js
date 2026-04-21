const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // 1. Admin user
    const adminPassword = process.env.ADMIN_PASSWORD || 'change-me-admin-password';
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    await db.query(
      `INSERT INTO users (name, username, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (username) DO NOTHING`,
      ['Admin CNT', 'admin', passwordHash, 'admin']
    );
    console.log('✓ Admin user created');

    // 2. VIP customer
    await db.query(
      `INSERT INTO customers (name, code, note)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING`,
      ['Đối tác VIP', 'VIP001', 'Khách hàng chính - đơn tem nhãn']
    );
    console.log('✓ VIP customer created');

    // 3. Paper sizes
    const paperSizes = [
      ['32x35', 320, 350, true],
      ['32x45', 320, 450, true],
      ['32x48', 320, 480, true]
    ];

    for (const [name, width, height, isCommon] of paperSizes) {
      await db.query(
        `INSERT INTO paper_sizes (name, width_mm, height_mm, is_common)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING`,
        [name, width, height, isCommon]
      );
    }
    console.log('✓ Paper sizes created');

    console.log('\n✅ Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
