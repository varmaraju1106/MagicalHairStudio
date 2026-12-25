const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyToken } = require("../../middleware/auth");

const router = express.Router();

// GET /api/notifications
router.get("/", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, message, tag, is_read, created_at
       FROM notifications
       WHERE user_id = ? OR user_id IS NULL
       ORDER BY created_at DESC
       LIMIT 20`,
      [req.user.userId]
    );

    return res.status(200).json({
      success: true,
      notifications: rows.map((n) => ({
        id: String(n.id),
        title: n.title,
        message: n.message,
        tag: n.tag,
        unread: !Boolean(n.is_read),
        time: new Date(n.created_at).toLocaleString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "short",
        }),
      })),
    });
  } catch (err) {
    console.error("[NOTIFICATIONS:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load notifications." });
  }
});

// PATCH /api/notifications/read-all
router.patch("/read-all", verifyToken, async (req, res) => {
  try {
    await pool.query("UPDATE notifications SET is_read = 1 WHERE user_id = ?", [
      req.user.userId,
    ]);
    return res.status(200).json({ success: true, message: "All notifications marked read." });
  } catch (err) {
    console.error("[NOTIFICATIONS:readAll]", err);
    return res.status(500).json({ success: false, message: "Failed to update notifications." });
  }
});

module.exports = router;
