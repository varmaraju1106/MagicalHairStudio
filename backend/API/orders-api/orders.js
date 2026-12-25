const express = require("express");
const { pool } = require("../../DB.js/db");
const { verifyToken } = require("../../middleware/auth");

const router = express.Router();

const HOME_SERVICE_FEE = 500;

// GET /api/orders — list authenticated user's bookings/orders + line items
router.get("/", verifyToken, async (req, res) => {
  try {
    const [orders] = await pool.query(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.userId]
    );

    if (orders.length === 0) {
      return res.status(200).json({ success: true, orders: [] });
    }

    const orderIds = orders.map((o) => o.id);
    const [items] = await pool.query(
      `SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => "?").join(",")})`,
      orderIds
    );

    const itemsByOrder = items.reduce((acc, item) => {
      if (!acc[item.order_id]) acc[item.order_id] = [];
      acc[item.order_id].push({
        id: item.id,
        productId: item.product_id,
        productName: item.product_name,
        image: item.image,
        quantity: item.quantity,
        unitPrice: Number(item.unit_price),
        homeServiceFee: Number(item.home_service_fee),
        serviceMode: item.service_mode,
        bookingDate: item.booking_date,
        bookingTime: item.booking_time,
        stylist: item.stylist,
      });
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      orders: orders.map((o) => ({
        id: o.id,
        orderRef: o.order_ref,
        customerName: o.customer_name,
        phone: o.phone,
        email: o.email,
        serviceMode: o.service_mode,
        shippingAddress: o.shipping_address,
        latitude: o.latitude !== null ? Number(o.latitude) : null,
        longitude: o.longitude !== null ? Number(o.longitude) : null,
        notes: o.notes,
        paymentMethod: o.payment_method,
        promoCode: o.promo_code,
        subtotal: Number(o.subtotal),
        homeServiceFee: Number(o.home_service_fee),
        discount: Number(o.discount),
        totalAmount: Number(o.total_amount),
        status: o.status,
        createdAt: o.created_at,
        items: itemsByOrder[o.id] || [],
      })),
    });
  } catch (err) {
    console.error("[ORDERS:list]", err);
    return res.status(500).json({ success: false, message: "Failed to fetch orders." });
  }
});

// POST /api/orders — create a new dynamic booking/order in MySQL
router.post("/", verifyToken, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      customerName,
      phone,
      email = null,
      shippingAddress = null,
      latitude = null,
      longitude = null,
      notes = null,
      paymentMethod = "Pay at Studio",
      promoCode = null,
      items = [],
    } = req.body || {};

    if (!customerName || !phone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Customer name, phone, and at least one cart item are required.",
      });
    }

    let subtotal = 0;
    let homeFeeTotal = 0;
    let hasHomeService = false;

    const normalizedItems = items.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = Math.max(0, Number(item.price ?? item.unitPrice) || 0);
      const mode = item.serviceMode === "home" ? "home" : "store";
      const fee = mode === "home" ? HOME_SERVICE_FEE : 0;
      if (mode === "home") hasHomeService = true;
      subtotal += unitPrice * qty;
      homeFeeTotal += fee * qty;
      return {
        productId: String(item.id || item.productId || ""),
        productName: String(item.name || item.productName || "Studio Service"),
        image: item.image || null,
        quantity: qty,
        unitPrice,
        homeServiceFee: fee,
        serviceMode: mode,
        bookingDate: item.bookingDate || null,
        bookingTime: item.bookingTime || null,
        stylist: item.stylist || null,
      };
    });

    const discount =
      promoCode && String(promoCode).toUpperCase() === "MAGICAL20"
        ? Math.round(subtotal * 0.2)
        : 0;
    const totalAmount = Math.max(0, subtotal + homeFeeTotal - discount);
    const orderRef = `MHS-${Math.floor(100000 + Math.random() * 900000)}`;

    await conn.beginTransaction();

    const [orderRes] = await conn.query(
      `INSERT INTO orders
        (order_ref, user_id, customer_name, phone, email, service_mode, shipping_address,
         latitude, longitude, notes, payment_method, promo_code, subtotal, home_service_fee,
         discount, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')`,
      [
        orderRef,
        req.user.userId,
        String(customerName).trim(),
        String(phone).trim(),
        email ? String(email).trim() : req.user.email,
        hasHomeService ? "home" : "store",
        shippingAddress ? String(shippingAddress).trim() : null,
        latitude !== null && latitude !== "" ? Number(latitude) : null,
        longitude !== null && longitude !== "" ? Number(longitude) : null,
        notes ? String(notes).trim() : null,
        String(paymentMethod).trim(),
        promoCode ? String(promoCode).trim().toUpperCase() : null,
        subtotal,
        homeFeeTotal,
        discount,
        totalAmount,
      ]
    );

    const orderId = orderRes.insertId;

    for (const line of normalizedItems) {
      await conn.query(
        `INSERT INTO order_items
          (order_id, product_id, product_name, image, quantity, unit_price, home_service_fee,
           service_mode, booking_date, booking_time, stylist)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          line.productId,
          line.productName,
          line.image,
          line.quantity,
          line.unitPrice,
          line.homeServiceFee,
          line.serviceMode,
          line.bookingDate,
          line.bookingTime,
          line.stylist,
        ]
      );
    }

    await conn.query(
      "INSERT INTO notifications (user_id, title, message, tag) VALUES (?, ?, ?, ?)",
      [
        req.user.userId,
        `Booking Confirmed · ${orderRef}`,
        `Your order (${normalizedItems.length} item${normalizedItems.length === 1 ? "" : "s"}, ₹${totalAmount.toLocaleString("en-IN")}) is confirmed.`,
        "Order",
      ]
    );

    await conn.commit();

    return res.status(201).json({
      success: true,
      message: "Order & slot confirmed!",
      order: {
        id: orderId,
        orderRef,
        subtotal,
        homeServiceFee: homeFeeTotal,
        discount,
        totalAmount,
        status: "Confirmed",
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error("[ORDERS:create]", err);
    return res.status(500).json({ success: false, message: "Failed to save order." });
  } finally {
    conn.release();
  }
});

module.exports = router;
