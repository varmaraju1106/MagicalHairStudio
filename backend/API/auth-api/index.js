const express = require("express");
const sendOtp = require("./sendOtp");
const verifyOtp = require("./verifyOtp");
const getMe = require("./me");
const { verifyToken } = require("../../middleware/auth");

const router = express.Router();

// All login & signup routes (Email + OTP)
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.get("/me", verifyToken, getMe);

module.exports = router;
