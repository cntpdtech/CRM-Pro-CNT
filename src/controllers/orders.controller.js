const ordersRepo = require('../repositories/orders.repository');
const orderItemsRepo = require('../repositories/order-items.repository');

async function list(req, res) {
  try {
    const { status, customer_id } = req.query;
    const orders = await ordersRepo.getAll({ status, customer_id });
    res.json(orders);
  } catch (err) {
    console.error('List orders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const order = await ordersRepo.getById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const items = await orderItemsRepo.getByOrderId(req.params.id);
    res.json({ ...order, items });
  } catch (err) {
    console.error('Get order error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { customer_id, order_date, delivery_date, note, items } = req.body;

    if (!customer_id) {
      return res.status(400).json({ error: 'customer_id is required' });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'At least one item is required' });
    }

    // Auto-generate order code
    const order_code = await ordersRepo.generateOrderCode();

    // Create order
    const order = await ordersRepo.create({
      order_code,
      customer_id,
      order_date,
      delivery_date,
      note,
      created_by: req.user.id
    });

    // Create items
    for (const item of items) {
      if (!item.label_template_paper_config_id || !item.ordered_qty) {
        continue;
      }

      await orderItemsRepo.create({
        order_id: order.id,
        label_template_paper_config_id: item.label_template_paper_config_id,
        ordered_qty: item.ordered_qty,
        unit_price: item.unit_price || 0,
        total_price: item.total_price || 0,
        requires_cut: item.requires_cut,
        note: item.note
      });
    }

    // Return full order with items
    const fullOrder = await ordersRepo.getById(order.id);
    const orderItems = await orderItemsRepo.getByOrderId(order.id);

    res.status(201).json({ ...fullOrder, items: orderItems });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { order_date, delivery_date, status, note } = req.body;

    const existingOrder = await ordersRepo.getById(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (status === 'closed') {
      const items = await orderItemsRepo.getByOrderId(req.params.id);
      const hasUndeliveredItem = items.some(item => (item.delivered_qty || 0) < (item.ordered_qty || 0));
      if (hasUndeliveredItem) {
        return res.status(400).json({ error: 'Cannot close order: some items are not fully delivered' });
      }
    }

    const order = await ordersRepo.update(req.params.id, {
      order_date,
      delivery_date,
      status,
      note
    });

    res.json(order);
  } catch (err) {
    console.error('Update order error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    const { reason } = req.body;

    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({ error: 'Delete reason is required' });
    }

    await ordersRepo.remove(req.params.id, reason);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete order error:', err);
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove
};
