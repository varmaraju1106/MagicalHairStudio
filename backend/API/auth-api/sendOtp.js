const crypto = require("crypto");
const { pool } = require("../../DB.js/db");
const { sendOtpEmail } = require("../../utils/mailer");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

/**
 * POST /api/auth/send-otp
 * Body: { email: string }
 * Generates a 6-digit OTP, stores its SHA-256 hash in MySQL (5-min expiry),
 * and delivers it STRICTLY to the user's email inbox via Nodemailer SMTP.
 * Never returns the OTP in the API response.
 */
async function sendOtp(req, res) {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Invalidate any previous unused OTPs for this email
    await pool.query(
      "UPDATE email_otps SET used = 1 WHERE email = ? AND used = 0",
      [email]
    );

    // Generate cryptographically secure 6-digit OTP
    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = hashOtp(otp);

    // Store with 5-minute expiry in UTC
    await pool.query(
      "INSERT INTO email_otps (email, otp_hash, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 5 MINUTE))",
      [email, otpHash]
    );

    // Deliver strictly to user's email inbox
    await sendOtpEmail(email, otp);

    const [existingUsers] = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    return res.status(200).json({
      success: true,
      message: "A 6-digit verification code has been sent to your email address.",
      isNewUser: existingUsers.length === 0,
      expiresInSeconds: 300,
    });
  } catch (err) {
    console.error("[AUTH:sendOtp]", err);
    return res.status(500).json({
      success: false,
      message:
        err.code === "SMTP_NOT_CONFIGURED"
          ? "Email service is not configured yet. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env."
          : "Unable to send OTP email right now. Please check your SMTP settings and try again.",
    });
  }
}

module.exports = sendOtp;
