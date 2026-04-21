const orderItemsRepo = require('../repositories/order-items.repository');

async function listByOrder(req, res) {
  try {
    const items = await orderItemsRepo.getByOrderId(req.params.orderId);
    res.json(items);
  } catch (err) {
    console.error('List order items error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const item = await orderItemsRepo.getById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Order item not found' });
    }
    res.json(item);
  } catch (err) {
    console.error('Get order item error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { order_id, label_template_paper_config_id, ordered_qty, note, requires_cut } = req.body;

    if (!order_id || !label_template_paper_config_id || !ordered_qty) {
      return res.status(400).json({
        error: 'order_id, label_template_paper_config_id, ordered_qty are required'
      });
    }

    if (ordered_qty <= 0) {
      return res.status(400).json({ error: 'ordered_qty must be greater than 0' });
    }

    const item = await orderItemsRepo.create({
      order_id,
      label_template_paper_config_id,
      ordered_qty,
      note,
      requires_cut
    });

    // Return full item with joined data
    const fullItem = await orderItemsRepo.getById(item.id);
    res.status(201).json(fullItem);
  } catch (err) {
    console.error('Create order item error:', err);
    if (err.message === 'Invalid label_template_paper_config_id') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { ordered_qty, note, requires_cut } = req.body;

    if (ordered_qty === undefined || ordered_qty === null) {
      return res.status(400).json({ error: 'ordered_qty is required' });
    }

    if (ordered_qty <= 0) {
      return res.status(400).json({ error: 'ordered_qty must be greater than 0' });
    }

    const currentItem = await orderItemsRepo.getById(req.params.id);
    if (!currentItem) {
      return res.status(404).json({ error: 'Order item not found' });
    }

    // Allow ordered_qty to be less than printed_qty if within tolerance (1 sheet rounding)
    if (ordered_qty < currentItem.printed_qty) {
      const diff = currentItem.printed_qty - ordered_qty;
      // If difference is more than 100 labels, reject it
      if (diff > 100) {
        return res.status(400).json({
          error: `ordered_qty (${ordered_qty}) cannot be less than printed_qty (${currentItem.printed_qty}) by more than 100. Difference: ${diff}`
        });
      }
      // Otherwise allow it (sheet rounding tolerance)
    }

    const nextRequiresCut = requires_cut === undefined ? currentItem.requires_cut : requires_cut;

    if (nextRequiresCut === true && currentItem.delivered_qty > currentItem.cut_qty) {
      return res.status(400).json({
        error: `Cannot set requires_cut=true when delivered_qty (${currentItem.delivered_qty}) exceeds cut_qty (${currentItem.cut_qty})`
      });
    }

    if (nextRequiresCut === false && currentItem.delivered_qty > currentItem.printed_qty) {
      return res.status(400).json({
        error: `Cannot set requires_cut=false when delivered_qty (${currentItem.delivered_qty}) exceeds printed_qty (${currentItem.printed_qty})`
      });
    }

    const item = await orderItemsRepo.update(req.params.id, {
      ordered_qty,
      note,
      requires_cut: nextRequiresCut
    });

    // Return full item with joined data
    const fullItem = await orderItemsRepo.getById(item.id);
    res.json(fullItem);
  } catch (err) {
    console.error('Update order item error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await orderItemsRepo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete order item error:', err);
    if (err.message === 'Cannot delete item with production logs') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  listByOrder,
  getOne,
  create,
  update,
  remove
};
