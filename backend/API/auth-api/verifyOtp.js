const crypto = require("crypto");
const { pool } = require("../../DB.js/db");
const { signToken } = require("../../middleware/auth");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

/**
 * POST /api/auth/verify-otp
 * Body: { email: string, otp: string }
 * Verifies the latest unexpired OTP in MySQL, creates the user row if signing up,
 * creates a welcome notification for new users, and returns a signed JWT + user object.
 */
async function verifyOtp(req, res) {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").trim();

    if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email and 6-digit OTP code.",
      });
    }

    const [otpRows] = await pool.query(
      `SELECT id, otp_hash, attempts, expires_at
       FROM email_otps
       WHERE email = ? AND used = 0 AND expires_at >= UTC_TIMESTAMP()
       ORDER BY id DESC
       LIMIT 1`,
      [email]
    );

    if (otpRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or not found. Please request a new code.",
      });
    }

    const record = otpRows[0];

    if (record.attempts >= 5) {
      await pool.query("UPDATE email_otps SET used = 1 WHERE id = ?", [record.id]);
      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Please request a new OTP.",
      });
    }

    const incomingHash = hashOtp(otp);
    if (incomingHash !== record.otp_hash) {
      await pool.query(
        "UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?",
        [record.id]
      );
      return res.status(401).json({
        success: false,
        message: "Incorrect OTP code. Please try again.",
      });
    }

    // Mark OTP as used
    await pool.query("UPDATE email_otps SET used = 1 WHERE id = ?", [record.id]);

    // Find or auto-create user in MySQL (handles both login & signup)
    const [existing] = await pool.query(
      `SELECT id, email, full_name, phone, gender, date_of_birth, hair_type, notes, is_verified, created_at
       FROM users WHERE email = ? LIMIT 1`,
      [email]
    );

    let user;
    let isNewUser = false;

    if (existing.length === 0) {
      isNewUser = true;
      const defaultName = email.split("@")[0].replace(/[._-]+/g, " ");
      const formattedName = defaultName
        .split(" ")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

      const [insertRes] = await pool.query(
        "INSERT INTO users (email, full_name, is_verified) VALUES (?, ?, 1)",
        [email, formattedName || "Studio Guest"]
      );

      const userId = insertRes.insertId;
      await pool.query(
        "INSERT INTO notifications (user_id, title, message, tag) VALUES (?, ?, ?, ?)",
        [
          userId,
          "Welcome to Magical Hair Studio",
          "Your account is verified. Complete your profile and save your shipping address with map location for faster bookings.",
          "Studio",
        ]
      );

      const [createdRows] = await pool.query(
        `SELECT id, email, full_name, phone, gender, date_of_birth, hair_type, notes, is_verified, created_at
         FROM users WHERE id = ? LIMIT 1`,
        [userId]
      );
      user = createdRows[0];
    } else {
      user = existing[0];
    }

    const token = signToken({ userId: user.id, email: user.email });

    return res.status(200).json({
      success: true,
      message: isNewUser ? "Account created & verified!" : "Login successful!",
      isNewUser,
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        gender: user.gender,
        dateOfBirth: user.date_of_birth,
        hairType: user.hair_type,
        notes: user.notes,
        isVerified: Boolean(user.is_verified),
        createdAt: user.created_at,
      },
    });
  } catch (err) {
    console.error("[AUTH:verifyOtp]", err);
    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP right now. Check MySQL connection.",
    });
  }
}

module.exports = verifyOtp;
