const express = require("express");
const { pool } = require("../../DB.js/db");
const {
  hashPassword,
  verifyPassword,
  signToken,
  verifyAdmin,
} = require("../../middleware/auth");

const router = express.Router();

/**
 * Ensures at least one admin row exists when admins table is empty,
 * seeding credentials securely from backend/.env with scrypt hashing.
 */
async function ensureSeedAdmin() {
  try {
    const [countRows] = await pool.query("SELECT COUNT(*) AS cnt FROM admins");
    if (countRows[0].cnt === 0) {
      const email = (process.env.ADMIN_EMAIL || "admin@magicalhairstudio.com")
        .trim()
        .toLowerCase();
      const password = process.env.ADMIN_PASSWORD || "Admin@12345";
      const fullName = process.env.ADMIN_NAME || "Studio Director";
      const hash = hashPassword(password);
      await pool.query(
        "INSERT INTO admins (email, full_name, password_hash, role) VALUES (?, ?, ?, 'super_admin')",
        [email, fullName, hash]
      );
      console.log(`[ADMIN] Seeded default admin account: ${email}`);
    }
  } catch (err) {
    console.error("[ADMIN:seed] Warning:", err.message);
  }
}

// POST /api/admin/auth/login — separate email + password credential login for Admin Panel
router.post("/login", async (req, res) => {
  try {
    await ensureSeedAdmin();

    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Admin email and password are required.",
      });
    }

    const [rows] = await pool.query(
      "SELECT id, email, full_name, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1",
      [email]
    );

    if (rows.length === 0 || !rows[0].is_active) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials.",
      });
    }

    const admin = rows[0];
    if (!verifyPassword(password, admin.password_hash)) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials.",
      });
    }

    await pool.query(
      "UPDATE admins SET last_login_at = UTC_TIMESTAMP() WHERE id = ?",
      [admin.id]
    );

    const token = signToken({
      adminId: admin.id,
      email: admin.email,
      role: admin.role,
      accountType: "admin",
    });

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        fullName: admin.full_name,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error("[ADMIN:login]", err);
    return res.status(500).json({
      success: false,
      message: "Unable to login. Check MySQL connection and run schema.sql.",
    });
  }
});

// GET /api/admin/auth/me (protected)
router.get("/me", verifyAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, email, full_name, role, last_login_at FROM admins WHERE id = ? LIMIT 1",
      [req.admin.adminId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Admin not found." });
    }
    const a = rows[0];
    return res.status(200).json({
      success: true,
      admin: {
        id: a.id,
        email: a.email,
        fullName: a.full_name,
        role: a.role,
        lastLoginAt: a.last_login_at,
      },
    });
  } catch (err) {
    console.error("[ADMIN:me]", err);
    return res.status(500).json({ success: false, message: "Failed to verify admin." });
  }
});

module.exports = router;
module.exports.ensureSeedAdmin = ensureSeedAdmin;
