const productionLogsRepo = require('../repositories/production-logs.repository');
const orderItemsRepo = require('../repositories/order-items.repository');
const db = require('../config/db');

class ProductionLogsController {
  async updateProduction(req, res) {
    const { order_item_id, action_type, input_mode, quantity, note } = req.body;
    const mode = input_mode === 'absolute' ? 'absolute' : 'increment';
    const performed_by = req.user.id;

    // Validate required fields
    if (!order_item_id || !action_type || quantity === undefined) {
      return res.status(400).json({ error: 'Missing required fields: order_item_id, action_type, quantity' });
    }

    // Validate action_type
    const validActions = ['print', 'cut', 'deliver'];
    if (!validActions.includes(action_type)) {
      return res.status(400).json({ error: 'Invalid action_type. Must be: print, cut, or deliver' });
    }

    // Validate quantity
    if (mode === 'increment' && quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be greater than 0 for increment mode' });
    }

    if (mode === 'absolute' && quantity < 0) {
      return res.status(400).json({ error: 'Quantity must be >= 0 for absolute mode' });
    }

    try {
      // Get current order item
      const item = await orderItemsRepo.getById(order_item_id);
      if (!item) {
        return res.status(404).json({ error: 'Order item not found' });
      }

      // Calculate new values based on action_type + input_mode
      let field, before_value, after_value;

      if (action_type === 'print') {
        field = 'printed_qty';
        before_value = item.printed_qty;
        after_value = mode === 'absolute' ? quantity : (before_value + quantity);

        // Allow printing up to 1 sheet more than ordered (for rounding)
        const labelsPerSheet = item.labels_per_sheet || 1;
        const maxAllowed = item.ordered_qty + labelsPerSheet;

        if (after_value > maxAllowed) {
          return res.status(400).json({
            error: `Cannot print more than ordered quantity (with 1 sheet tolerance). Ordered: ${item.ordered_qty}, Max allowed: ${maxAllowed}, Current: ${before_value}, Target: ${after_value}`
          });
        }

        if (after_value < item.cut_qty) {
          return res.status(400).json({
            error: `Printed quantity cannot be less than cut quantity. Cut: ${item.cut_qty}, Target print: ${after_value}`
          });
        }

        if (item.requires_cut === false && after_value < item.delivered_qty) {
          return res.status(400).json({
            error: `Printed quantity cannot be less than delivered quantity. Delivered: ${item.delivered_qty}, Target print: ${after_value}`
          });
        }
      } else if (action_type === 'cut') {
        if (item.requires_cut === false) {
          return res.status(400).json({ error: 'This item does not require cutting' });
        }

        field = 'cut_qty';
        before_value = item.cut_qty;
        after_value = mode === 'absolute' ? quantity : (before_value + quantity);

        if (after_value > item.printed_qty) {
          return res.status(400).json({
            error: `Cannot cut more than printed quantity. Printed: ${item.printed_qty}, Current: ${before_value}, Target: ${after_value}`
          });
        }

        if (after_value < item.delivered_qty) {
          return res.status(400).json({
            error: `Cut quantity cannot be less than delivered quantity. Delivered: ${item.delivered_qty}, Target cut: ${after_value}`
          });
        }
      } else if (action_type === 'deliver') {
        field = 'delivered_qty';
        before_value = item.delivered_qty;
        after_value = mode === 'absolute' ? quantity : (before_value + quantity);

        const maxDeliverable = item.requires_cut === false ? item.printed_qty : item.cut_qty;
        if (after_value > maxDeliverable) {
          return res.status(400).json({
            error: item.requires_cut === false
              ? `Cannot deliver more than printed quantity. Printed: ${item.printed_qty}, Current: ${before_value}, Target: ${after_value}`
              : `Cannot deliver more than cut quantity. Cut: ${item.cut_qty}, Current: ${before_value}, Target: ${after_value}`
          });
        }
      }

      // Start transaction
      const client = await db.pool.connect();
      try {
        await client.query('BEGIN');

        // Update order_item
        await client.query(
          `UPDATE order_items SET ${field} = $1, updated_at = NOW() WHERE id = $2`,
          [after_value, order_item_id]
        );

        // Create production log
        const logResult = await client.query(
          `INSERT INTO production_logs
           (order_item_id, action_type, input_mode, quantity, before_value, after_value, note, performed_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING *`,
          [order_item_id, action_type, mode, quantity, before_value, after_value, note, performed_by]
        );

        // Update order_item status based on progress
        let newStatus = 'pending';
        const updatedItem = await client.query('SELECT * FROM order_items WHERE id = $1', [order_item_id]);
        const current = updatedItem.rows[0];

        if (current.delivered_qty === current.ordered_qty) {
          newStatus = 'completed';
        } else if (current.delivered_qty > 0) {
          newStatus = 'delivering';
        } else if (current.cut_qty > 0) {
          newStatus = 'cutting';
        } else if (current.printed_qty > 0) {
          newStatus = 'printing';
        }

        await client.query(
          `UPDATE order_items SET status = $1 WHERE id = $2`,
          [newStatus, order_item_id]
        );

        // Auto-update order status based on all items
        const orderItemsResult = await client.query(
          `SELECT oi.*
           FROM order_items oi
           WHERE oi.order_id = $1`,
          [item.order_id]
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
          [orderStatus, item.order_id]
        );

        await client.query('COMMIT');

        res.json({
          success: true,
          log: logResult.rows[0],
          updated_item: {
            id: order_item_id,
            [field]: after_value,
            status: newStatus
          }
        });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('Error updating production:', error);
      res.status(500).json({ error: 'Failed to update production' });
    }
  }

  async listAll(req, res) {
    try {
      const logs = await productionLogsRepo.findAll();
      res.json(logs);
    } catch (error) {
      console.error('Error fetching all production logs:', error);
      res.status(500).json({ error: 'Failed to fetch production logs' });
    }
  }

  async listByOrderItem(req, res) {
    try {
      const { itemId } = req.params;
      const logs = await productionLogsRepo.findByOrderItem(itemId);
      res.json(logs);
    } catch (error) {
      console.error('Error fetching production logs:', error);
      res.status(500).json({ error: 'Failed to fetch production logs' });
    }
  }

  async listByOrder(req, res) {
    try {
      const { orderId } = req.params;
      const logs = await productionLogsRepo.findByOrder(orderId);
      res.json(logs);
    } catch (error) {
      console.error('Error fetching production logs:', error);
      res.status(500).json({ error: 'Failed to fetch production logs' });
    }
  }
}

module.exports = new ProductionLogsController();
