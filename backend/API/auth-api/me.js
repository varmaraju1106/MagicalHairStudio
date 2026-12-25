const { pool } = require("../../DB.js/db");

/**
 * GET /api/auth/me (protected)
 * Returns the authenticated user's profile from MySQL.
 */
async function getMe(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT id, email, full_name, phone, gender, date_of_birth, hair_type, notes, is_verified, created_at
       FROM users WHERE id = ? LIMIT 1`,
      [req.user.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    const u = rows[0];
    return res.status(200).json({
      success: true,
      user: {
        id: u.id,
        email: u.email,
        fullName: u.full_name,
        phone: u.phone,
        gender: u.gender,
        dateOfBirth: u.date_of_birth,
        hairType: u.hair_type,
        notes: u.notes,
        isVerified: Boolean(u.is_verified),
        createdAt: u.created_at,
      },
    });
  } catch (err) {
    console.error("[AUTH:me]", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user session.",
    });
  }
}

module.exports = getMe;
