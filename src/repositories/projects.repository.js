const pool = require('../config/db');

class ProjectsRepository {
  // Projects
  async findAllProjects() {
    const { rows } = await pool.query(
      'SELECT * FROM projects ORDER BY created_at DESC'
    );
    return rows;
  }

  async findProjectById(id) {
    const { rows } = await pool.query(
      'SELECT * FROM projects WHERE id = $1',
      [id]
    );
    return rows[0];
  }

  async createProject(data) {
    const { name, client, address, start_date, end_date, note } = data;
    const { rows } = await pool.query(
      `INSERT INTO projects (name, client, address, start_date, end_date, note)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, client, address, start_date, end_date, note]
    );
    return rows[0];
  }

  async updateProject(id, data) {
    const { name, client, address, start_date, end_date, note } = data;
    const { rows } = await pool.query(
      `UPDATE projects
       SET name = $1, client = $2, address = $3,
           start_date = $4, end_date = $5, note = $6,
           updated_at = NOW()
       WHERE id = $7 RETURNING *`,
      [name, client, address, start_date, end_date, note, id]
    );
    return rows[0];
  }

  async deleteProject(id) {
    await pool.query('DELETE FROM projects WHERE id = $1', [id]);
  }

  // Project Items
  async findItemsByProject(projectId) {
    const { rows } = await pool.query(
      'SELECT * FROM project_items WHERE project_id = $1 ORDER BY id',
      [projectId]
    );
    return rows;
  }

  async createItem(data) {
    const { project_id, name, type, status, price, note, location, quantity, due_date, assigned_to, description, width, height, count, unit_price, discount, unit_type, qty, subtotal, final_price } = data;
    const { rows } = await pool.query(
      `INSERT INTO project_items (project_id, name, type, status, price, note, location, quantity, due_date, assigned_to, description, width, height, count, unit_price, discount, unit_type, qty, subtotal, final_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) RETURNING *`,
      [project_id, name, type, status || 'new', price || 0, note, location, quantity, due_date, assigned_to, description, width || null, height || null, count || 1, unit_price || 0, discount || 0, unit_type || 'other', qty || 1, subtotal || 0, final_price || 0]
    );
    return rows[0];
  }

  async updateItem(id, data) {
    const { name, type, status, price, note, location, quantity, due_date, assigned_to, description, width, height, count, unit_price, discount, unit_type, qty, subtotal, final_price } = data;
    const { rows } = await pool.query(
      `UPDATE project_items
       SET name = $1, type = $2, status = $3, price = $4, note = $5,
           location = $6, quantity = $7, due_date = $8, assigned_to = $9, description = $10,
           width = $11, height = $12, count = $13, unit_price = $14, discount = $15,
           unit_type = $16, qty = $17, subtotal = $18, final_price = $19, updated_at = NOW()
       WHERE id = $20 RETURNING *`,
      [name, type, status, price, note, location, quantity, due_date, assigned_to, description, width || null, height || null, count || 1, unit_price || 0, discount || 0, unit_type || 'other', qty || 1, subtotal || 0, final_price || 0, id]
    );
    return rows[0];
  }

  async deleteItem(id) {
    await pool.query('DELETE FROM project_items WHERE id = $1', [id]);
  }

  // Project Payments
  async findPaymentsByProject(projectId) {
    const { rows } = await pool.query(
      'SELECT * FROM project_payments WHERE project_id = $1 ORDER BY payment_date DESC',
      [projectId]
    );
    return rows;
  }

  async createPayment(data) {
    const { project_id, payment_date, amount, note } = data;
    const { rows } = await pool.query(
      `INSERT INTO project_payments (project_id, payment_date, amount, note)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [project_id, payment_date, amount, note]
    );
    return rows[0];
  }

  async deletePayment(id) {
    await pool.query('DELETE FROM project_payments WHERE id = $1', [id]);
  }

  // Statistics
  async getProjectStats(projectId) {
    const { rows } = await pool.query(
      `SELECT
        COUNT(pi.id) as total_items,
        COALESCE(SUM(COALESCE(pi.final_price, pi.price)), 0) as total_value,
        COALESCE(SUM(CASE WHEN pi.status = 'done' THEN COALESCE(pi.final_price, pi.price) ELSE 0 END), 0) as completed_value,
        COALESCE((SELECT SUM(amount) FROM project_payments WHERE project_id = $1), 0) as total_paid
       FROM project_items pi
       WHERE pi.project_id = $1`,
      [projectId]
    );
    return rows[0];
  }
}

module.exports = new ProjectsRepository();
