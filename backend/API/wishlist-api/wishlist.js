const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyToken } = require("../../middleware/auth");

const router = express.Router();

// GET /api/wishlist — current user's wishlist
router.get("/", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT w.id, w.product_id, w.created_at, p.name, p.price, p.image, p.category_label
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [req.user.userId]
    );
    return res.status(200).json({
      success: true,
      wishlist: rows.map((r) => ({
        id: r.id,
        productId: r.product_id,
        name: r.name,
        price: Number(r.price),
        image: r.image,
        categoryLabel: r.category_label,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    console.error("[WISHLIST:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load wishlist." });
  }
});

// POST /api/wishlist/toggle — add/remove product from wishlist
router.post("/toggle", verifyToken, async (req, res) => {
  try {
    const productId = String(req.body?.productId || "").trim();
    if (!productId) {
      return res.status(400).json({ success: false, message: "productId is required." });
    }

    const [existing] = await pool.query(
      "SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ? LIMIT 1",
      [req.user.userId, productId]
    );

    if (existing.length > 0) {
      await pool.query("DELETE FROM wishlist_items WHERE id = ?", [existing[0].id]);
      return res.status(200).json({ success: true, wishlisted: false });
    }

    await pool.query(
      "INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)",
      [req.user.userId, productId]
    );
    return res.status(201).json({ success: true, wishlisted: true });
  } catch (err) {
    console.error("[WISHLIST:toggle]", err);
    return res.status(500).json({ success: false, message: "Failed to update wishlist." });
  }
});

module.exports = router;
