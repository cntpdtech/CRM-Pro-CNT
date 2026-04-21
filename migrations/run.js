const bcrypt = require('bcryptjs');
const db = require('../src/config/db');
const fs = require('fs');
const path = require('path');

async function runMigrations() {
  console.log('Running migrations...');

  // Get all migration files sorted by number
  const migrationFiles = fs.readdirSync(__dirname)
    .filter(file => file.endsWith('.sql') && file.match(/^\d+/))
    .sort((a, b) => {
      const numA = parseInt(a.match(/^\d+/)[0]);
      const numB = parseInt(b.match(/^\d+/)[0]);
      return numA - numB;
    });

  console.log(`Found ${migrationFiles.length} migration files`);

  // Run each migration file
  for (const file of migrationFiles) {
    console.log(`\nRunning ${file}...`);
    try {
      const sql = fs.readFileSync(path.join(__dirname, file), 'utf8');
      await db.query(sql);
      console.log(`✓ ${file} completed`);
    } catch (err) {
      console.error(`❌ Error in ${file}:`, err.message);
      // Continue with next migration if it's a duplicate column/table error
      if (err.message.includes('already exists') || err.message.includes('duplicate')) {
        console.log(`⚠️  ${file} skipped (already applied)`);
        continue;
      }
      throw err;
    }
  }

  // Generate password hash for admin (if not already done)
  const adminPassword = process.env.ADMIN_PASSWORD || 'change-me-admin-password';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  // Insert admin user (if not exists)
  await db.query(
    `INSERT INTO users (name, username, password_hash, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (username) DO NOTHING`,
    ['Admin CNT', 'admin', passwordHash, 'admin']
  );
  console.log('✓ Admin user created/verified');

  // Insert VIP customer (if not exists)
  await db.query(
    `INSERT INTO customers (name, code, note)
     VALUES ($1, $2, $3)
     ON CONFLICT DO NOTHING`,
    ['Đối tác VIP', 'VIP001', 'Khách hàng chính - đơn tem nhãn']
  );
  console.log('✓ VIP customer created/verified');

  // Insert paper sizes (if not exists)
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
  console.log('✓ Paper sizes created/verified');

  console.log('\n✅ All migrations completed successfully!');
  process.exit(0);
}

runMigrations().catch(err => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
