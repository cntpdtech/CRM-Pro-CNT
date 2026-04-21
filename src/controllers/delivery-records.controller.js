const deliveryRecordsRepo = require('../repositories/delivery-records.repository');
const orderItemsRepo = require('../repositories/order-items.repository');
const db = require('../config/db');

// Create delivery record(s)
async function createDeliveryRecord(req, res) {
  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const { items, note } = req.body;
    const createdBy = req.user?.id || null;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items array is required' });
    }

    // Generate single delivery code for all items
    const deliveryCode = await deliveryRecordsRepo.generateDeliveryCode();
    const deliveryDate = new Date().toISOString().split('T')[0];

    const createdRecords = [];

    for (const item of items) {
      const { order_item_id, delivery_qty } = item;

      if (!order_item_id || !delivery_qty || delivery_qty <= 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Invalid item data' });
      }

      // Get order item to check available quantity
      const orderItem = await orderItemsRepo.getById(order_item_id);
      if (!orderItem) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: `Order item ${order_item_id} not found` });
      }

      const maxDeliverable = orderItem.requires_cut === false
        ? orderItem.printed_qty
        : orderItem.cut_qty;
      const availableQty = maxDeliverable - orderItem.delivered_qty;
      if (delivery_qty > availableQty) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          error: `Delivery quantity (${delivery_qty}) exceeds available quantity (${availableQty}) for item ${order_item_id}`
        });
      }

      // Create delivery record
      const result = await client.query(
        `INSERT INTO delivery_records
         (delivery_code, order_item_id, delivery_qty, delivery_date, note, created_by)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [deliveryCode, order_item_id, delivery_qty, deliveryDate, note || null, createdBy]
      );

      // Update order item delivered_qty
      await client.query(
        `UPDATE order_items
         SET delivered_qty = delivered_qty + $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [delivery_qty, order_item_id]
      );

      createdRecords.push(result.rows[0]);
    }

    // Auto-update order status based on all items
    // Get order_id from first item
    const firstOrderItem = await orderItemsRepo.getById(items[0].order_item_id);
    if (firstOrderItem) {
      const orderItemsResult = await client.query(
        `SELECT oi.*
         FROM order_items oi
         WHERE oi.order_id = $1`,
        [firstOrderItem.order_id]
      );
      const allItems = orderItemsResult.rows;

      let orderStatus = 'pending';
      const allCompleted = allItems.every(i => i.delivered_qty >= i.ordered_qty);
      const anyDelivering = allItems.some(i => i.delivered_qty > 0 && i.delivered_qty < i.ordered_qty);
      const anyCutting = allItems.some(i => i.requires_cut !== false && i.cut_qty > 0 && i.cut_qty < i.printed_qty);
      const anyPrinting = allItems.some(i => i.printed_qty > 0 && i.printed_qty < i.ordered_qty);

      if (allCompleted) {
        orderStatus = 'completed';
      } else if (anyDelivering) {
        orderStatus = 'delivering';
      } else if (anyCutting) {
        orderStatus = 'cutting';
      } else if (anyPrinting) {
        orderStatus = 'printing';
      }

      await client.query(
        `UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2`,
        [orderStatus, firstOrderItem.order_id]
      );
    }

    await client.query('COMMIT');

    res.json({
      delivery_code: deliveryCode,
      records: createdRecords
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create delivery error:', error);
    res.status(500).json({ error: 'Failed to create delivery record' });
  } finally {
    client.release();
  }
}

// Get all delivery records
async function getAllDeliveryRecords(req, res) {
  try {
    const records = await deliveryRecordsRepo.getAll();
    res.json(records);
  } catch (error) {
    console.error('Get all delivery records error:', error);
    res.status(500).json({ error: 'Failed to fetch delivery records' });
  }
}

// Get delivery by code
async function getDeliveryByCode(req, res) {
  try {
    const { code } = req.params;
    const record = await deliveryRecordsRepo.getByCode(code);

    if (!record) {
      return res.status(404).json({ error: 'Delivery record not found' });
    }

    res.json(record);
  } catch (error) {
    console.error('Get delivery by code error:', error);
    res.status(500).json({ error: 'Failed to fetch delivery record' });
  }
}

// Get deliveries by order
async function getDeliveriesByOrder(req, res) {
  try {
    const { orderId } = req.params;
    const records = await deliveryRecordsRepo.getByOrder(orderId);
    res.json(records);
  } catch (error) {
    console.error('Get deliveries by order error:', error);
    res.status(500).json({ error: 'Failed to fetch delivery records' });
  }
}

module.exports = {
  createDeliveryRecord,
  getAllDeliveryRecords,
  getDeliveryByCode,
  getDeliveriesByOrder
};
