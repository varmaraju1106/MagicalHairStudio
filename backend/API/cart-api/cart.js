const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyToken } = require("../../middleware/auth");

const router = express.Router();

// GET /api/cart — authenticated user's persisted pending cart
router.get("/", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, p.name, p.price, p.image, p.category_label
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?
       ORDER BY c.updated_at DESC`,
      [req.user.userId]
    );
    return res.status(200).json({ success: true, items: rows });
  } catch (err) {
    console.error("[CART:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load cart." });
  }
});

// POST /api/cart — upsert item into pending MySQL cart
router.post("/", verifyToken, async (req, res) => {
  try {
    const {
      productId,
      quantity = 1,
      serviceMode = "store",
      bookingDate = null,
      bookingTime = null,
      stylist = null,
    } = req.body || {};

    if (!productId) {
      return res.status(400).json({ success: false, message: "productId is required." });
    }

    const mode = serviceMode === "home" ? "home" : "store";
    const qty = Math.max(1, Number(quantity) || 1);

    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity, service_mode, booking_date, booking_time, stylist)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         quantity = VALUES(quantity),
         booking_date = COALESCE(VALUES(booking_date), booking_date),
         booking_time = COALESCE(VALUES(booking_time), booking_time),
         stylist = COALESCE(VALUES(stylist), stylist)`,
      [req.user.userId, String(productId), qty, mode, bookingDate, bookingTime, stylist]
    );

    return res.status(200).json({ success: true, message: "Cart synced." });
  } catch (err) {
    console.error("[CART:upsert]", err);
    return res.status(500).json({ success: false, message: "Failed to sync cart item." });
  }
});

// DELETE /api/cart/:productId
router.delete("/:productId", verifyToken, async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
      [req.user.userId, req.params.productId]
    );
    return res.status(200).json({ success: true, message: "Removed from cart." });
  } catch (err) {
    console.error("[CART:delete]", err);
    return res.status(500).json({ success: false, message: "Failed to remove cart item." });
  }
});

// DELETE /api/cart — clear user's pending cart after checkout
router.delete("/", verifyToken, async (req, res) => {
  try {
    await pool.query("DELETE FROM cart_items WHERE user_id = ?", [req.user.userId]);
    return res.status(200).json({ success: true, message: "Cart cleared." });
  } catch (err) {
    console.error("[CART:clear]", err);
    return res.status(500).json({ success: false, message: "Failed to clear cart." });
  }
});

module.exports = router;
