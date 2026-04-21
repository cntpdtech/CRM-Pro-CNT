// Import data from old localStorage to PostgreSQL
const { pool } = require('./src/config/db');

const oldData = {
  project: {"name":"Quán Hải sản Phố Núi","client":"Anh Huy","addr":"Tây Ninh","start":"","end":"","note":""},
  items: [
    {"id":3,"name":"Tranh vẽ Tường","location":"Phía trước / bên trái quán","type":"khac","status":"done","qty":"1 tấm / 30m2","amount":15000000,"desc":"Tranh vẽ sơn nước lên tường theo mẫu anh huy đưa","createdAt":"11/4/2026","due":"","assign":"Anh Nguyên"},
    {"id":4,"name":"Hàng rào","location":"Cổng trước","type":"khac","status":"done","qty":"1 Gói","amount":5000000,"desc":"Bồn bông ngang cổng + lối đi từ cổng vào","createdAt":"11/4/2026","due":"","assign":"Anh Nguyên"},
    {"id":5,"name":"Chữ nổi quảng cáo","location":"Toàn quán","type":"bang-hieu","status":"doing","qty":"1 Gói","amount":43500000,"desc":"1 Bộ Cổng Trước (Hải Sản Phố Núi + Seafood & Beer) ; 1 Bộ + Logo Cổng Sau ; 1 Bộ + Núi Background ; 1 Bộ ở Cổng gỗ","createdAt":"11/4/2026"},
    {"id":6,"name":"Thi công lối đi","location":"Cổng","type":"khac","status":"done","qty":"1 Gói","amount":3000000,"desc":"Lối đi từ cổng vào","createdAt":"11/4/2026","due":"","assign":"Anh Nguyên"},
    {"id":3,"name":"Bê tường để vẽ tranh","location":"","type":"khac","status":"done","qty":"1 Gói","amount":5000000,"due":"","assign":"Anh Nguyên","desc":"Bê tường trước khi vẽ","created":"11/4/2026"},
    {"id":4,"name":"Bồn Bông","location":"Cổng","type":"khac","status":"done","qty":"4 cái","amount":3000000,"due":"","assign":"","desc":"Theo hình mẫu anh huy đưa. Xi măng, đá chẻ, giả đá","created":"11/4/2026"},
    {"id":5,"name":"Background Cổ Điển","location":"Mặt trước bên trái","type":"khac","status":"done","qty":"1 Gói","amount":56000000,"due":"","assign":"Anh Nguyên","desc":"Vách trang trí thi công như hình vẽ","created":"11/4/2026"},
    {"id":6,"name":"Lắp camera mới","location":"Toàn quán","type":"camera","status":"doing","qty":"2 Camera","amount":2720000,"due":"","assign":"Anh Tiến","desc":"Camera Hikvision DS-2CD1021G2-LIU x 2 x 1.360.000 = 2.720.000","created":"17/4/2026"},
    {"id":7,"name":"Di dời camera + sửa chữa Camera cũ + vệ sinh + Reset đầu ghi","location":"Toàn quán","type":"camera","status":"new","qty":"1 Gói","amount":0,"due":"","assign":"Anh Tiến","desc":"Sửa camera không lên hình x 1\nDi dời camera Imou x 1\nSửa camera nhiễu hình x 1\nChỉnh góc camera x 3\nVệ sinh toàn bộ camera x 1\nReset pass đầu ghi x 2","created":"17/4/2026"},
    {"id":8,"name":"Dây tín hiệu mạng","location":"Toàn quán","type":"camera","status":"doing","qty":"158m","amount":1106000,"due":"","assign":"Anh Tiến","desc":"Nhân công kéo dây mạng kèm vật tư: 158m x 17.000 = 1.106.000","created":"17/4/2026"}
  ],
  payments: [
    {"id":1,"name":"Tạm ứng đợt 1","amount":20000000,"due":"2026-03-23","status":"paid","note":""},
    {"id":2,"name":"Tạm ứng đợt 2","amount":25000000,"due":"2026-03-28","status":"paid","note":""},
    {"id":3,"name":"Tạm ứng đợt 3","amount":20000000,"due":"2026-04-04","status":"paid","note":""},
    {"id":4,"name":"Tạm ứng đợt 4","amount":30000000,"due":"2026-04-11","status":"paid","note":""}
  ]
};

async function importData() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Create project
    const projectResult = await client.query(
      `INSERT INTO projects (name, client, address, start_date, end_date, note)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [
        oldData.project.name,
        oldData.project.client,
        oldData.project.addr,
        oldData.project.start || null,
        oldData.project.end || null,
        oldData.project.note
      ]
    );

    const projectId = projectResult.rows[0].id;
    console.log(`✅ Created project: ${oldData.project.name} (ID: ${projectId})`);

    // 2. Import items
    for (const item of oldData.items) {
      await client.query(
        `INSERT INTO project_items (
          project_id, name, location, type, status, quantity, price,
          description, assigned_to, due_date, width, height, count, unit_price, discount
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [
          projectId,
          item.name,
          item.location || '',
          item.type,
          item.status,
          item.qty || '',
          item.amount || 0,
          item.desc || item.description || '',
          item.assign || '',
          item.due || null,
          0, // width
          0, // height
          1, // count
          0, // unit_price
          0  // discount
        ]
      );
      console.log(`  ✅ Imported item: ${item.name}`);
    }

    // 3. Import payments
    for (const payment of oldData.payments) {
      await client.query(
        `INSERT INTO project_payments (project_id, payment_date, amount, note)
         VALUES ($1, $2, $3, $4)`,
        [
          projectId,
          payment.due,
          payment.amount,
          payment.note || payment.name
        ]
      );
      console.log(`  ✅ Imported payment: ${payment.name}`);
    }

    await client.query('COMMIT');
    console.log('\n🎉 Import completed successfully!');
    console.log(`Project ID: ${projectId}`);
    console.log(`Items: ${oldData.items.length}`);
    console.log(`Payments: ${oldData.payments.length}`);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Import failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

importData().catch(console.error);
