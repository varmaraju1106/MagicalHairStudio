const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyAdmin } = require("../../middleware/auth");

const router = express.Router();
router.use(verifyAdmin);

// GET /api/admin/orders — full e-commerce orders list with fulfillment, tracking & returns
router.get("/", async (req, res) => {
  try {
    const status = req.query.status ? String(req.query.status) : "all";
    let sql = "SELECT * FROM orders";
    const params = [];
    if (status && status !== "all") {
      sql += " WHERE fulfillment_status = ?";
      params.push(status);
    }
    sql += " ORDER BY created_at DESC";

    const [orders] = await pool.query(sql, params);
    if (orders.length === 0) {
      return res.status(200).json({ success: true, orders: [] });
    }

    const orderIds = orders.map((o) => o.id);
    const [items] = await pool.query(
      `SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => "?").join(",")})`,
      orderIds
    );

    const byOrder = items.reduce((acc, it) => {
      if (!acc[it.order_id]) acc[it.order_id] = [];
      acc[it.order_id].push(it);
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      orders: orders.map((o) => ({
        ...o,
        total_amount: Number(o.total_amount),
        subtotal: Number(o.subtotal),
        home_service_fee: Number(o.home_service_fee),
        discount: Number(o.discount),
        items: byOrder[o.id] || [],
      })),
    });
  } catch (err) {
    console.error("[ADMIN:orders:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load orders." });
  }
});

// PATCH /api/admin/orders/:id — update fulfillment status, tracking number, return status & reason
router.patch("/:id", async (req, res) => {
  try {
    const {
      fulfillmentStatus,
      returnStatus,
      trackingNumber,
      returnReason,
    } = req.body || {};

    const orderId = Number(req.params.id);
    const [existing] = await pool.query("SELECT * FROM orders WHERE id = ? LIMIT 1", [orderId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const curr = existing[0];
    const nextFulfill = fulfillmentStatus || curr.fulfillment_status;
    const nextReturn = returnStatus || curr.return_status;
    const nextTracking = trackingNumber !== undefined ? trackingNumber : curr.tracking_number;
    const nextReason = returnReason !== undefined ? returnReason : curr.return_reason;

    await pool.query(
      `UPDATE orders
       SET fulfillment_status = ?, status = ?, return_status = ?, tracking_number = ?, return_reason = ?
       WHERE id = ?`,
      [nextFulfill, nextFulfill, nextReturn, nextTracking, nextReason, orderId]
    );

    // Notify customer dynamically
    await pool.query(
      "INSERT INTO notifications (user_id, title, message, tag) VALUES (?, ?, ?, 'Order')",
      [
        curr.user_id,
        `Order ${curr.order_ref} Updated`,
        `Fulfillment: ${nextFulfill}${nextReturn !== "None" ? ` · Return: ${nextReturn}` : ""}${
          nextTracking ? ` · Tracking: ${nextTracking}` : ""
        }`,
      ]
    );

    return res.status(200).json({ success: true, message: "Order updated." });
  } catch (err) {
    console.error("[ADMIN:orders:update]", err);
    return res.status(500).json({ success: false, message: "Failed to update order." });
  }
});

// GET /api/admin/orders/pending/carts — Pending / Abandoned customer cart data
router.get("/pending/carts", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.user_id, u.full_name, u.email, u.phone,
              c.product_id, p.name AS product_name, p.price, p.image,
              c.quantity, c.service_mode, c.booking_date, c.booking_time, c.updated_at
       FROM cart_items c
       JOIN users u ON u.id = c.user_id
       JOIN products p ON p.id = c.product_id
       ORDER BY c.updated_at DESC`
    );
    return res.status(200).json({ success: true, carts: rows });
  } catch (err) {
    console.error("[ADMIN:pending:carts]", err);
    return res.status(500).json({ success: false, message: "Failed to load pending carts." });
  }
});

// GET /api/admin/orders/pending/wishlists — Pending customer wishlist data
router.get("/pending/wishlists", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT w.id, w.user_id, u.full_name, u.email,
              w.product_id, p.name AS product_name, p.price, p.image, p.category_label, w.created_at
       FROM wishlist_items w
       JOIN users u ON u.id = w.user_id
       JOIN products p ON p.id = w.product_id
       ORDER BY w.created_at DESC`
    );
    return res.status(200).json({ success: true, wishlists: rows });
  } catch (err) {
    console.error("[ADMIN:pending:wishlists]", err);
    return res.status(500).json({ success: false, message: "Failed to load pending wishlists." });
  }
});

module.exports = router;
