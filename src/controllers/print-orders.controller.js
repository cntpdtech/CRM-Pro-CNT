const printOrdersRepo = require('../repositories/print-orders.repository');
const orderItemsRepo = require('../repositories/order-items.repository');
const db = require('../config/db');

// Tạo lệnh in mới
async function createPrintOrder(req, res) {
  try {
    const { order_item_id, ordered_sheets, note } = req.body;
    const created_by = req.user?.id || null;

    if (!order_item_id || !ordered_sheets || ordered_sheets <= 0) {
      return res.status(400).json({ error: 'order_item_id and ordered_sheets (> 0) are required' });
    }

    // Get order item info
    const orderItem = await orderItemsRepo.getById(order_item_id);
    if (!orderItem) {
      return res.status(404).json({ error: 'Order item not found' });
    }

    const labelsPerSheet = orderItem.labels_per_sheet || 1;
    const ordered_labels = ordered_sheets * labelsPerSheet;

    // Get pending/printing print orders for this item
    const existingOrders = await printOrdersRepo.getByOrderItem(order_item_id);
    const pendingLabels = existingOrders
      .filter(po => ['pending', 'printing'].includes(po.status))
      .reduce((sum, po) => sum + (po.ordered_labels || 0), 0);

    // Check if exceeds remaining quantity (including pending orders)
    // Allow tolerance of 1 sheet for rounding
    const remainingToPrint = orderItem.ordered_qty - orderItem.printed_qty - pendingLabels;
    const tolerance = labelsPerSheet; // Allow up to 1 sheet over

    if (ordered_labels > remainingToPrint + tolerance) {
      return res.status(400).json({
        error: `Số lượng ra lệnh (${ordered_labels} tem) vượt quá số còn phải in (${remainingToPrint} tem) quá nhiều. Đã có ${pendingLabels} tem đang chờ/in.`
      });
    }

    const printOrder = await printOrdersRepo.create({
      order_item_id,
      order_code: orderItem.order_code,
      ordered_sheets,
      ordered_labels,
      note,
      created_by,
      status: 'pending'
    });

    res.status(201).json(printOrder);
  } catch (error) {
    console.error('Create print order error:', error);
    res.status(500).json({ error: 'Failed to create print order' });
  }
}

// Lấy danh sách lệnh in đang chờ
async function getPendingPrintOrders(req, res) {
  try {
    const orders = await printOrdersRepo.getPending();
    res.json(orders);
  } catch (error) {
    console.error('Get pending print orders error:', error);
    res.status(500).json({ error: 'Failed to get pending print orders' });
  }
}

// Lấy lịch sử lệnh in của một order item
async function getPrintOrdersByItem(req, res) {
  try {
    const { itemId } = req.params;
    const orders = await printOrdersRepo.getByOrderItem(itemId);
    res.json(orders);
  } catch (error) {
    console.error('Get print orders by item error:', error);
    res.status(500).json({ error: 'Failed to get print orders' });
  }
}

// Bắt đầu in (chuyển sang printing)
async function startPrinting(req, res) {
  try {
    const { id } = req.params;

    const printOrder = await printOrdersRepo.getById(id);
    if (!printOrder) {
      return res.status(404).json({ error: 'Print order not found' });
    }

    if (printOrder.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending orders can be started' });
    }

    const updated = await printOrdersRepo.updateStatus(id, 'printing');
    res.json(updated);
  } catch (error) {
    console.error('Start printing error:', error);
    res.status(500).json({ error: 'Failed to start printing' });
  }
}

// Xác nhận hoàn thành (tick xong)
async function completePrintOrder(req, res) {
  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { actual_sheets, actual_labels, note } = req.body;

    const printOrder = await printOrdersRepo.getById(id);
    if (!printOrder) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Print order not found' });
    }

    if (!['pending', 'printing'].includes(printOrder.status)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Only pending/printing orders can be completed' });
    }

    // Use ordered quantity if actual not provided
    const finalSheets = actual_sheets !== undefined ? actual_sheets : printOrder.ordered_sheets;
    const finalLabels = actual_labels !== undefined ? actual_labels : printOrder.ordered_labels;

    if (finalLabels <= 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Actual labels must be greater than 0' });
    }

    // Update print order status
    const updated = await printOrdersRepo.updateStatus(id, 'completed', {
      actual_sheets: finalSheets,
      actual_labels: finalLabels,
      note
    });

    // Update order_item printed_qty
    await client.query(
      `UPDATE order_items
       SET printed_qty = printed_qty + $1, updated_at = NOW()
       WHERE id = $2`,
      [finalLabels, printOrder.order_item_id]
    );

    await client.query('COMMIT');

    res.json(updated);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Complete print order error:', error);
    res.status(500).json({ error: 'Failed to complete print order' });
  } finally {
    client.release();
  }
}

// Hủy lệnh in
async function cancelPrintOrder(req, res) {
  try {
    const { id } = req.params;
    const { note } = req.body;

    const printOrder = await printOrdersRepo.getById(id);
    if (!printOrder) {
      return res.status(404).json({ error: 'Print order not found' });
    }

    if (!['pending', 'printing'].includes(printOrder.status)) {
      return res.status(400).json({ error: 'Only pending/printing orders can be cancelled' });
    }

    const updated = await printOrdersRepo.updateStatus(id, 'cancelled', { note });
    res.json(updated);
  } catch (error) {
    console.error('Cancel print order error:', error);
    res.status(500).json({ error: 'Failed to cancel print order' });
  }
}

// Sửa lệnh in (chỉ pending)
async function updatePrintOrder(req, res) {
  try {
    const { id } = req.params;
    const { ordered_sheets, note } = req.body;

    if (!ordered_sheets || ordered_sheets <= 0) {
      return res.status(400).json({ error: 'ordered_sheets (> 0) is required' });
    }

    const printOrder = await printOrdersRepo.getById(id);
    if (!printOrder) {
      return res.status(404).json({ error: 'Print order not found' });
    }

    if (printOrder.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending orders can be updated' });
    }

    const labelsPerSheet = printOrder.labels_per_sheet || 1;
    const ordered_labels = ordered_sheets * labelsPerSheet;

    const updated = await printOrdersRepo.update(id, {
      ordered_sheets,
      ordered_labels,
      note
    });

    if (!updated) {
      return res.status(404).json({ error: 'Print order not found or not pending' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Update print order error:', error);
    res.status(500).json({ error: 'Failed to update print order' });
  }
}

// Xóa lệnh in (chỉ pending)
async function deletePrintOrder(req, res) {
  try {
    const { id } = req.params;

    const printOrder = await printOrdersRepo.getById(id);
    if (!printOrder) {
      return res.status(404).json({ error: 'Print order not found' });
    }

    if (printOrder.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending orders can be deleted' });
    }

    await printOrdersRepo.remove(id);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete print order error:', error);
    res.status(500).json({ error: 'Failed to delete print order' });
  }
}

module.exports = {
  createPrintOrder,
  getPendingPrintOrders,
  getPrintOrdersByItem,
  startPrinting,
  completePrintOrder,
  cancelPrintOrder,
  updatePrintOrder,
  deletePrintOrder
};
