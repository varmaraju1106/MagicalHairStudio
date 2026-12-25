const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyToken } = require("../../middleware/auth");

const router = express.Router();

function formatUser(u) {
  return {
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    phone: u.phone,
    gender: u.gender,
    dateOfBirth: u.date_of_birth ? String(u.date_of_birth).slice(0, 10) : null,
    hairType: u.hair_type,
    notes: u.notes,
    isVerified: Boolean(u.is_verified),
    createdAt: u.created_at,
  };
}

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

// GET /api/profile — user profile + saved shipping addresses
router.get("/", verifyToken, async (req, res) => {
  try {
    const [users] = await pool.query(
      `SELECT id, email, full_name, phone, gender, date_of_birth, hair_type, notes, is_verified, created_at
       FROM users WHERE id = ? LIMIT 1`,
      [req.user.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const [addresses] = await pool.query(
      `SELECT * FROM user_addresses
       WHERE user_id = ?
       ORDER BY is_default DESC, updated_at DESC`,
      [req.user.userId]
    );

    return res.status(200).json({
      success: true,
      user: formatUser(users[0]),
      addresses: addresses.map(formatAddress),
    });
  } catch (err) {
    console.error("[PROFILE:get]", err);
    return res.status(500).json({ success: false, message: "Failed to load profile." });
  }
});

// PUT /api/profile — update user profile details
router.put("/", verifyToken, async (req, res) => {
  try {
    const fullName = req.body?.fullName ? String(req.body.fullName).trim() : null;
    const phone = req.body?.phone ? String(req.body.phone).trim() : null;
    const gender = req.body?.gender ? String(req.body.gender).trim() : null;
    const dateOfBirth = req.body?.dateOfBirth ? String(req.body.dateOfBirth).trim() : null;
    const hairType = req.body?.hairType ? String(req.body.hairType).trim() : null;
    const notes = req.body?.notes ? String(req.body.notes).trim() : null;

    await pool.query(
      `UPDATE users
       SET full_name = ?, phone = ?, gender = ?, date_of_birth = ?, hair_type = ?, notes = ?
       WHERE id = ?`,
      [fullName, phone, gender, dateOfBirth || null, hairType, notes, req.user.userId]
    );

    const [updated] = await pool.query(
      `SELECT id, email, full_name, phone, gender, date_of_birth, hair_type, notes, is_verified, created_at
       FROM users WHERE id = ? LIMIT 1`,
      [req.user.userId]
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: formatUser(updated[0]),
    });
  } catch (err) {
    console.error("[PROFILE:update]", err);
    return res.status(500).json({ success: false, message: "Failed to update profile." });
  }
});

module.exports = router;
