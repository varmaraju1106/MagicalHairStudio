const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyToken } = require("../../middleware/auth");

const router = express.Router();

function formatAddress(a) {
  return {
    id: a.id,
    userId: a.user_id,
    label: a.label,
    recipientName: a.recipient_name,
    phone: a.phone,
    addressLine: a.address_line,
    landmark: a.landmark,
    city: a.city,
    state: a.state,
    pincode: a.pincode,
    country: a.country,
    latitude: a.latitude !== null ? Number(a.latitude) : null,
    longitude: a.longitude !== null ? Number(a.longitude) : null,
    isDefault: Boolean(a.is_default),
    createdAt: a.created_at,
  };
}

// GET /api/profile/addresses
router.get("/", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, updated_at DESC",
      [req.user.userId]
    );
    return res.status(200).json({ success: true, addresses: rows.map(formatAddress) });
  } catch (err) {
    console.error("[ADDRESS:list]", err);
    return res.status(500).json({ success: false, message: "Failed to load addresses." });
  }
});

// POST /api/profile/addresses — save new shipping address with lat/lng geolocation coordinates
router.post("/", verifyToken, async (req, res) => {
  try {
    const {
      label = "Home",
      recipientName = null,
      phone = null,
      addressLine,
      landmark = null,
      city = null,
      state = null,
      pincode = null,
      country = "India",
      latitude = null,
      longitude = null,
      isDefault = false,
    } = req.body || {};

    if (!addressLine || !String(addressLine).trim()) {
      return res.status(400).json({
        success: false,
        message: "Address line is required.",
      });
    }

    const lat = latitude !== null && latitude !== "" ? Number(latitude) : null;
    const lng = longitude !== null && longitude !== "" ? Number(longitude) : null;

    if (isDefault) {
      await pool.query("UPDATE user_addresses SET is_default = 0 WHERE user_id = ?", [
        req.user.userId,
      ]);
    }

    // If this is the user's first address, auto-mark as default
    const [countRows] = await pool.query(
      "SELECT COUNT(*) AS cnt FROM user_addresses WHERE user_id = ?",
      [req.user.userId]
    );
    const shouldDefault = isDefault || countRows[0].cnt === 0 ? 1 : 0;

    const [insertRes] = await pool.query(
      `INSERT INTO user_addresses
        (user_id, label, recipient_name, phone, address_line, landmark, city, state, pincode, country, latitude, longitude, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.userId,
        String(label).trim(),
        recipientName ? String(recipientName).trim() : null,
        phone ? String(phone).trim() : null,
        String(addressLine).trim(),
        landmark ? String(landmark).trim() : null,
        city ? String(city).trim() : null,
        state ? String(state).trim() : null,
        pincode ? String(pincode).trim() : null,
        country ? String(country).trim() : "India",
        Number.isFinite(lat) ? lat : null,
        Number.isFinite(lng) ? lng : null,
        shouldDefault,
      ]
    );

    const [created] = await pool.query(
      "SELECT * FROM user_addresses WHERE id = ? LIMIT 1",
      [insertRes.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Shipping address saved.",
      address: formatAddress(created[0]),
    });
  } catch (err) {
    console.error("[ADDRESS:create]", err);
    return res.status(500).json({ success: false, message: "Failed to save address." });
  }
});

// PUT /api/profile/addresses/:id
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const addressId = Number(req.params.id);
    if (!addressId) {
      return res.status(400).json({ success: false, message: "Invalid address ID." });
    }

    const {
      label = "Home",
      recipientName = null,
      phone = null,
      addressLine,
      landmark = null,
      city = null,
      state = null,
      pincode = null,
      country = "India",
      latitude = null,
      longitude = null,
      isDefault = false,
    } = req.body || {};

    if (!addressLine || !String(addressLine).trim()) {
      return res.status(400).json({ success: false, message: "Address line is required." });
    }

    const lat = latitude !== null && latitude !== "" ? Number(latitude) : null;
    const lng = longitude !== null && longitude !== "" ? Number(longitude) : null;

    if (isDefault) {
      await pool.query("UPDATE user_addresses SET is_default = 0 WHERE user_id = ?", [
        req.user.userId,
      ]);
    }

    const [result] = await pool.query(
      `UPDATE user_addresses
       SET label = ?, recipient_name = ?, phone = ?, address_line = ?, landmark = ?,
           city = ?, state = ?, pincode = ?, country = ?, latitude = ?, longitude = ?,
           is_default = IF(? = 1, 1, is_default)
       WHERE id = ? AND user_id = ?`,
      [
        String(label).trim(),
        recipientName ? String(recipientName).trim() : null,
        phone ? String(phone).trim() : null,
        String(addressLine).trim(),
        landmark ? String(landmark).trim() : null,
        city ? String(city).trim() : null,
        state ? String(state).trim() : null,
        pincode ? String(pincode).trim() : null,
        country ? String(country).trim() : "India",
        Number.isFinite(lat) ? lat : null,
        Number.isFinite(lng) ? lng : null,
        isDefault ? 1 : 0,
        addressId,
        req.user.userId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }

    const [rows] = await pool.query("SELECT * FROM user_addresses WHERE id = ? LIMIT 1", [
      addressId,
    ]);

    return res.status(200).json({
      success: true,
      message: "Shipping address updated.",
      address: formatAddress(rows[0]),
    });
  } catch (err) {
    console.error("[ADDRESS:update]", err);
    return res.status(500).json({ success: false, message: "Failed to update address." });
  }
});

// PATCH /api/profile/addresses/:id/default — mark one address as default
router.patch("/:id/default", verifyToken, async (req, res) => {
  try {
    const addressId = Number(req.params.id);
    await pool.query("UPDATE user_addresses SET is_default = 0 WHERE user_id = ?", [
      req.user.userId,
    ]);
    const [result] = await pool.query(
      "UPDATE user_addresses SET is_default = 1 WHERE id = ? AND user_id = ?",
      [addressId, req.user.userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }
    return res.status(200).json({ success: true, message: "Default address updated." });
  } catch (err) {
    console.error("[ADDRESS:default]", err);
    return res.status(500).json({ success: false, message: "Failed to set default address." });
  }
});

// DELETE /api/profile/addresses/:id
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const addressId = Number(req.params.id);
    const [result] = await pool.query(
      "DELETE FROM user_addresses WHERE id = ? AND user_id = ?",
      [addressId, req.user.userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }
    return res.status(200).json({ success: true, message: "Address removed." });
  } catch (err) {
    console.error("[ADDRESS:delete]", err);
    return res.status(500).json({ success: false, message: "Failed to delete address." });
  }
});

module.exports = router;
