const nodemailer = require("nodemailer");

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/**
 * Sends a 6-digit OTP email strictly to the recipient's inbox via Nodemailer SMTP.
 * Throws a structured error when SMTP credentials are missing so OTPs are never leaked in responses.
 */
async function sendOtpEmail(toEmail, otp) {
  if (!isSmtpConfigured()) {
    const err = new Error("SMTP is not configured in backend/.env");
    err.code = "SMTP_NOT_CONFIGURED";
    throw err;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #faf8f5; border: 1px solid #e5d9c9; border-radius: 20px; padding: 32px; color: #1c1714;">
      <p style="font-size: 11px; letter-spacing: 0.24em; text-transform: uppercase; color: #9c743d; margin: 0 0 8px;">Magical Hair Studio</p>
      <h1 style="font-family: Georgia, serif; font-size: 28px; font-weight: 600; margin: 0 0 12px;">Your Login Verification Code</h1>
      <p style="font-size: 14px; color: #6f6257; line-height: 1.6; margin: 0 0 24px;">
        Enter the 6-digit one-time passcode below to sign in to your Magical Hair Studio account. This code expires in <strong>5 minutes</strong>.
      </p>
      <div style="background: #1c1714; color: #f0d7a2; text-align: center; font-size: 32px; font-weight: 700; letter-spacing: 10px; padding: 18px 24px; border-radius: 14px; margin: 0 0 24px;">
        ${otp}
      </div>
      <p style="font-size: 12px; color: #6f6257; margin: 0;">
        If you did not request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"Magical Hair Studio" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: `${otp} is your Magical Hair Studio verification code`,
    text: `Your Magical Hair Studio OTP is ${otp}. It expires in 5 minutes.`,
    html,
  });

  return { sentViaSmtp: true };
}

module.exports = { sendOtpEmail, isSmtpConfigured };
